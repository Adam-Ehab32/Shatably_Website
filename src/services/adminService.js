import { apiRequest } from "./apiClient.js";

export const adminService = {
  listApprovals() {
    return apiRequest("/admin/approvals");
  },
  updateApproval(id, status) {
    return apiRequest(`/admin/approvals/${id}`, {
      method: "PATCH",
      body: { status },
    });
  },
  listComplaints() {
    return apiRequest("/admin/complaints");
  },
  resolveComplaint(id) {
    return apiRequest(`/admin/complaints/${id}/resolve`, {
      method: "PATCH",
    });
  },
};
