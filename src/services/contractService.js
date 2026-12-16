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

export const contractService = {
  list(params = {}) {
    return apiRequest(`${API_CONFIG.endpoints.contracts}${buildQuery(params)}`, {
      method: "GET",
    });
  },

  getById(contractId) {
    return apiRequest(`${API_CONFIG.endpoints.contracts}/${contractId}`, {
      method: "GET",
    });
  },

  updateStatus(contractId, status) {
    return apiRequest(`${API_CONFIG.endpoints.contracts}/${contractId}/status`, {
      method: "PATCH",
      body: { status },
    });
  },

  updateMilestoneStatus(contractId, milestoneId, status) {
    return apiRequest(
      `${API_CONFIG.endpoints.contracts}/${contractId}/milestones/${milestoneId}/status`,
      {
        method: "PATCH",
        body: { status },
      }
    );
  },
};
