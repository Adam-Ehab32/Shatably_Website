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

export const adminService = {
  listAdmins() {
    return apiRequest(API_CONFIG.endpoints.adminAdmins, {
      method: "GET",
    });
  },

  createAdmin(payload) {
    return apiRequest(API_CONFIG.endpoints.adminAdmins, {
      method: "POST",
      body: payload,
    });
  },

  changeAdminRole(adminId, role) {
    return apiRequest(`${API_CONFIG.endpoints.adminAdmins}/${adminId}/role`, {
      method: "PATCH",
      body: { role },
    });
  },

  getStats({ from, to } = {}) {
    return apiRequest(`${API_CONFIG.endpoints.adminStats}${buildQuery({ from, to })}`, {
      method: "GET",
    });
  },

  getReport(type, { from, to, format = "json" } = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.adminReports}/${type}${buildQuery({ from, to, format })}`,
      {
        method: "GET",
      }
    );
  },

  getReportDownloadUrl(type, { from, to, format = "csv" } = {}) {
    return `${API_CONFIG.baseUrl || ""}${API_CONFIG.endpoints.adminReports}/${type}${buildQuery({
      from,
      to,
      format,
    })}`;
  },

  listApprovals() {
    return apiRequest(API_CONFIG.endpoints.approvals, {
      method: "GET",
    });
  },

  updateApproval(id, status) {
    return apiRequest(`${API_CONFIG.endpoints.approvals}/${id}`, {
      method: "PATCH",
      body: { status },
    });
  },

  listComplaints() {
    return apiRequest(API_CONFIG.endpoints.complaints, {
      method: "GET",
    });
  },

  resolveComplaint(id) {
    return apiRequest(`${API_CONFIG.endpoints.complaints}/${id}/resolve`, {
      method: "PATCH",
    });
  },
};
