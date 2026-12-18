import { cleanPhone, fullPhone } from "./format";

// In development, requests go through the Vite proxy so the session cookies are same-site
const BASE = (import.meta.env.DEV ? "" : import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "") + "/api/v1";

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors; // [{ field, message }]
  }
}

export const SESSION_EXPIRED = "shatably:session-expired";

// Several requests can hit a 401 together; they share one refresh, because the refresh token rotates.
let refreshing = null;
const refreshSession = () =>
  (refreshing ??= fetch(`${BASE}/auth/refresh`, { method: "POST", credentials: "include" })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => (refreshing = null)));

const NO_REFRESH = ["/auth/login", "/auth/refresh", "/auth/signup", "/auth/logout", "/auth/reset-password"];

async function send(method, path, body, { blob = false } = {}, isRetry = false) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: "include",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(0, "");
  }

  if (res.status === 401 && !isRetry && !NO_REFRESH.some((p) => path.startsWith(p))) {
    if (await refreshSession()) return send(method, path, body, { blob }, true);
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }

  if (res.ok && blob) return res.blob();
  const json = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.message ?? "", json?.errors);
  return json?.data ?? null;
}

const query = (params = {}) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return entries.length ? `?${new URLSearchParams(entries)}` : "";
};

const get = (path, params) => send("GET", path + query(params));
const post = (path, body) => send("POST", path, body);
const patch = (path, body) => send("PATCH", path, body);
const del = (path, body) => send("DELETE", path, body);

const withPhone = (body) => (body.phone_num ? { ...body, phone_num: fullPhone(body.phone_num) } : body);

const form = (fields, name, files = []) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    data.append(key, typeof value === "object" ? JSON.stringify(value) : value);
  });
  files.forEach((file) => data.append(name, file));
  return data;
};

export const api = {
  auth: {
    me: () => get("/auth/me").then((d) => d.user),
    login: (body) => post("/auth/login", body),
    logout: () => post("/auth/logout"),
    signup: (kind, body) => post(`/auth/signup/${kind}`, withPhone(body)).then((d) => d.user),
    requestReset: (email) => post("/auth/request-password-reset", { email }),
    reset: (body) => post("/auth/reset-password", body),
    changePassword: (body) => post("/auth/change-password", body),
  },
  users: {
    updateMe: (body) => patch("/users/me", withPhone(body)).then((d) => d.user),
    // Permanent: removes the account and everything it owns, and the API clears the session cookies
    deleteMe: (password) => del("/users/me", { password }),
    // Phones are stored as +2010…, so a search for 010… has to lose its leading zero
    list: (params) => get("/users", { ...params, q: /^[+\s\d٠-٩-]+$/.test(params.q ?? "") ? cleanPhone(params.q).replace(/^0/, "") : params.q }),
    setStatus: (id, status) => patch(`/users/${id}/status`, { status }),
  },
  posts: {
    list: (params) => get("/posts", params),
    recommended: () => get("/posts/recommended"),
    get: (id) => get(`/posts/${id}`),
    create: (body, photos) => post("/posts", form(body, "photos", photos)).then((d) => d.post),
    update: (id, body) => patch(`/posts/${id}`, body).then((d) => d.post),
    setStatus: (id, status) => patch(`/posts/${id}/status`, { status }),
    addPhotos: (id, photos) => post(`/posts/${id}/photos`, form({}, "photos", photos)),
    deletePhoto: (id, photoId) => del(`/posts/${id}/photos/${photoId}`),
    apply: (id, body) => post(`/posts/${id}/applications`, body).then((d) => d.application),
    invite: (id, body) => post(`/posts/${id}/invitations`, body),
  },
  applications: {
    list: (params) => get("/applications", params),
    get: (id) => get(`/applications/${id}`),
    update: (id, body) => patch(`/applications/${id}`, body).then((d) => d.application),
    setStatus: (id, status, reason) => patch(`/applications/${id}/status`, { status, reason }).then((d) => d.application),
  },
  invitations: {
    list: (params) => get("/invitations", params),
    decline: (id, reason) => patch(`/invitations/${id}/status`, { status: "DECLINED", reason }),
    cancel: (id) => del(`/invitations/${id}`),
  },
  providers: {
    list: (params) => get("/providers", params),
    get: (id) => get(`/providers/${id}`),
    portfolio: (id) => get(`/providers/${id}/portfolio`).then((d) => d.items),
    updateMe: (body) => patch("/providers/me", body),
    uploadDocs: (files) => post("/providers/me/docs", form({}, "docs", files)).then((d) => d.docs),
    deleteDoc: (id) => del(`/providers/me/docs/${id}`),
    docs: (id) => get(`/providers/${id}/docs`).then((d) => d.docs),
    setDocStatus: (id, status) => patch(`/providers/${id}/doc-status`, { status }),
    addPortfolio: (body, images) => post("/providers/me/portfolio", form(body, "images", images)),
    updatePortfolio: (pid, body) => patch(`/providers/me/portfolio/${pid}`, body),
    deletePortfolio: (pid) => del(`/providers/me/portfolio/${pid}`),
    addPortfolioImages: (pid, images) => post(`/providers/me/portfolio/${pid}/images`, form({}, "images", images)),
    deletePortfolioImage: (pid, id) => del(`/providers/me/portfolio/${pid}/images/${id}`),
  },
  contracts: {
    list: (params) => get("/contracts", params),
    get: (id) => get(`/contracts/${id}`),
    setStatus: (id, status) => patch(`/contracts/${id}/status`, { status }),
    setMilestone: (id, mId, status) => patch(`/contracts/${id}/milestones/${mId}/status`, { status }),
    review: (id, body) => post(`/contracts/${id}/review`, body),
  },
  payments: {
    list: (params) => get("/payments", params),
    uploadProof: (id, file) => post(`/payments/${id}/verification`, form({}, "proof", [file])),
    setStatus: (id, status, reason) => patch(`/payments/${id}/status`, { status, reason }),
  },
  reviews: {
    list: (params) => get("/reviews", params),
    update: (id, body) => patch(`/reviews/${id}`, body),
    setStatus: (id, status) => patch(`/reviews/${id}/status`, { status }),
  },
  chats: {
    list: () => get("/chats").then((d) => d.items),
    open: (body) => post("/chats", body).then((d) => d.chat),
    messages: (id, before) => get(`/chats/${id}/messages`, { before }),
    send: (id, content) => post(`/chats/${id}/messages`, { content }),
    markRead: (id) => patch(`/chats/${id}/read`),
  },
  notifications: {
    list: (params) => get("/notifications", params),
    unread: () => get("/notifications/unread-count").then((d) => d.count),
    markRead: (id) => patch(`/notifications/${id}/read`),
  },
  admin: {
    stats: (params) => get("/admin/stats", params),
    admins: () => get("/admin/admins").then((d) => d.items),
    createAdmin: (body) => post("/admin/admins", withPhone(body)),
    deleteAdmin: (id) => del(`/admin/admins/${id}`),
    setRole: (id, role) => patch(`/admin/admins/${id}/role`, { role }),
    // Detailed reports (trades, provider-performance) come from database functions and accept sortBy/order
    report: (type, params) => get(`/admin/reports/${type}`, { ...params, format: "json" }),
    reportCsv: (type, params) => send("GET", `/admin/reports/${type}${query({ ...params, format: "csv" })}`, undefined, { blob: true }),
  },
};

// Receipts and papers answer with a redirect to a signed file, so an <img> or a link can use the
// address directly. An <img> can't refresh an expired session, so do that first.
export async function protectedFiles(paths) {
  await api.auth.me();
  return paths.map((path) => BASE + path);
}
