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
  // Super Admin endpoints (`/api/v1/admin/*`)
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
    return apiRequest(
      `${API_CONFIG.endpoints.adminStats}${buildQuery({ from, to })}`,
      {
        method: "GET",
      }
    );
  },

  getReport(type, { from, to, format = "json" } = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.adminReports}/${type}${buildQuery({
        from,
        to,
        format,
      })}`,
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

  // Shared Moderator + Super Admin user governance (`/api/v1/users`)
  listUsers(params = {}) {
    return apiRequest(`${API_CONFIG.endpoints.users}${buildQuery(params)}`, {
      method: "GET",
    });
  },

  updateUserStatus(userId, { status, reason } = {}) {
    return apiRequest(`${API_CONFIG.endpoints.users}/${userId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },
};