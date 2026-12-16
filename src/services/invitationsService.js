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

export const invitationService = {
  create(postId, payload) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}/invitations`, {
      method: "POST",
      body: payload,
    });
  },

  list(params = {}) {
    return apiRequest(`/api/v1/invitations${buildQuery(params)}`, {
      method: "GET",
    });
  },

  updateStatus(invId, { status, reason } = {}) {
    return apiRequest(`/api/v1/invitations/${invId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },

  cancel(invId) {
    return apiRequest(`/api/v1/invitations/${invId}`, {
      method: "DELETE",
    });
  },
};
