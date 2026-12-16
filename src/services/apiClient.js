import { API_CONFIG } from "./api.js";
import { buildFriendlyError } from "../utils/friendlyError.js";

let refreshPromise = null;

function buildUrl(path) {
  if (path.startsWith("http")) return path;
  return `${API_CONFIG.baseUrl || ""}${path}`;
}

function getCurrentLang() {
  if (typeof document !== "undefined" && document.documentElement.lang) {
    return document.documentElement.lang;
  }
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("shatably_lang") || "ar";
  }
  return "ar";
}

function extractBackendMessage(data) {
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const details = data.errors
      .map((e) => e.message || e.msg || e.detail || "")
      .map((s) => String(s).trim())
      .filter(Boolean)
      .join(" — ");
    if (details) return details;
  }

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }

  return "";
}

async function parseBody(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }
  return response.text().catch(() => null);
}

export async function refreshSession() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const response = await fetch(buildUrl(API_CONFIG.endpoints.refresh), {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error("Session expired");
    }
    return parseBody(response);
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {}, _retry = false } = options;
  const lang = getCurrentLang();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };

  let response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      credentials: "include",
      headers: requestHeaders,
      ...(body !== undefined
        ? { body: isFormData || typeof body === "string" ? body : JSON.stringify(body) }
        : {}),
    });
  } catch (networkErr) {
    const friendly = buildFriendlyError(
      { status: 0, message: networkErr?.message || "" },
      lang
    );
    const error = new Error(friendly.cause);
    error.status = 0;
    error.friendly = friendly;
    throw error;
  }

  const isAuthPath =
    path.includes("/auth/login") ||
    path.includes("/auth/refresh") ||
    path.includes("/auth/signup");

  if (response.status === 401 && !_retry && !isAuthPath) {
    try {
      await refreshSession();
      return apiRequest(path, { method, body, headers, _retry: true });
    } catch {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("shatably:session-expired"));
      }
      const friendly = buildFriendlyError({ status: 401 }, lang);
      const error = new Error(friendly.cause);
      error.status = 401;
      error.friendly = friendly;
      throw error;
    }
  }

  const data = await parseBody(response);

  if (!response.ok) {
    const backendMsg = extractBackendMessage(data);
    const friendly = buildFriendlyError(
      { status: response.status, message: backendMsg },
      lang
    );
    const error = new Error(friendly.cause);
    error.status = response.status;
    error.errors = data?.errors || [];
    error.friendly = friendly;
    throw error;
  }

  return data;
}
