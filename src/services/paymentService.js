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

export const paymentService = {
  list(params = {}) {
    return apiRequest(`${API_CONFIG.endpoints.wallet}${buildQuery(params)}`, {
      method: "GET",
    });
  },

  uploadProof(paymentId, proofFile) {
    const formData = new FormData();
    formData.append("proof", proofFile);

    return apiRequest(`${API_CONFIG.endpoints.wallet}/${paymentId}/verification`, {
      method: "POST",
      body: formData,
    });
  },

  getProofUrl(paymentId) {
    return `${API_CONFIG.baseUrl || ""}${API_CONFIG.endpoints.wallet}/${paymentId}/verification`;
  },

  updateStatus(paymentId, { status, reason } = {}) {
    return apiRequest(`${API_CONFIG.endpoints.wallet}/${paymentId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },
};
