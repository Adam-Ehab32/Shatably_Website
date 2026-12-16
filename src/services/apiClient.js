import { API_CONFIG } from "./api.js";

let refreshPromise = null;

function buildUrl(path) {
  return `${API_CONFIG.baseUrl || ""}${path}`;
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
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errData = await parseBody(response);
      const error = new Error(errData?.message || "Session refresh failed");
      error.status = response.status;
      throw error;
    }

    return parseBody(response);
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, _retry = false } = {}
) {
  const response = await fetch(buildUrl(path), {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const isAuthEndpoint =
    path === API_CONFIG.endpoints.login ||
    path === API_CONFIG.endpoints.refresh ||
    path === API_CONFIG.endpoints.logout ||
    path === API_CONFIG.endpoints.signupClient ||
    path === API_CONFIG.endpoints.signupProvider;

  if (response.status === 401 && !_retry && !isAuthEndpoint) {
    try {
      await refreshSession();
      return apiRequest(path, { method, body, headers, _retry: true });
    } catch (refreshErr) {
      window.dispatchEvent(new CustomEvent("shatably:session-expired"));
      throw refreshErr;
    }
  }

  const data = await parseBody(response);

  if (!response.ok) {
    const error = new Error(data?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.errors = data?.errors;
    throw error;
  }

  return data;
}
