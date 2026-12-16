import { apiRequest } from "./apiClient.js";

export const contractService = {
  list() {
    return apiRequest("/contracts");
  },
  listMilestones(contractId) {
    return apiRequest(`/contracts/${contractId}/milestones`);
  },
  verifyMilestone(contractId, milestoneId) {
    return apiRequest(`/contracts/${contractId}/milestones/${milestoneId}/verify`, {
      method: "PATCH",
    });
  },
};
