import { apiRequest } from "./api.js";

export const adminService = {
  getApprovals: () => apiRequest("/admin/approvals"),
};
