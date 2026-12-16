import { apiRequest } from "./apiClient.js";

export const jobService = {
  list(params = {}) {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/jobs${query ? `?${query}` : ""}`);
  },
  create(payload) {
    return apiRequest("/jobs", { method: "POST", body: payload });
  },
  inviteProvider(jobId, providerId) {
    return apiRequest(`/jobs/${jobId}/invitations`, {
      method: "POST",
      body: { providerId },
    });
  },
};
