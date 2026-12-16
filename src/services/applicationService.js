import { API_CONFIG } from "./api.js";
import { apiRequest } from "./apiClient.js";

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const applicationService = {
  create(postId, payload) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}/applications`, {
      method: "POST",
      body: payload,
    });
  },

  list(params = {}) {
    return apiRequest(`${API_CONFIG.endpoints.proposals}${buildQuery(params)}`, {
      method: "GET",
    });
  },

  getById(appId) {
    return apiRequest(`${API_CONFIG.endpoints.proposals}/${appId}`, {
      method: "GET",
    });
  },

  update(appId, payload) {
    return apiRequest(`${API_CONFIG.endpoints.proposals}/${appId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(appId, { status, reason } = {}) {
    return apiRequest(`${API_CONFIG.endpoints.proposals}/${appId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },
};
