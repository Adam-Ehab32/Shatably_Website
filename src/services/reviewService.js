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

export const reviewService = {
  create(contractId, payload) {
    return apiRequest(`${API_CONFIG.endpoints.contracts}/${contractId}/review`, {
      method: "POST",
      body: payload,
    });
  },

  list(params = {}) {
    return apiRequest(`/api/v1/reviews${buildQuery(params)}`, {
      method: "GET",
    });
  },

  update(reviewId, payload) {
    return apiRequest(`/api/v1/reviews/${reviewId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(reviewId, { status, reason } = {}) {
    return apiRequest(`/api/v1/reviews/${reviewId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },
};
