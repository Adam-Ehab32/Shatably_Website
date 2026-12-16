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

export const notificationService = {
  list(params = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.notifications}${buildQuery(params)}`,
      {
        method: "GET",
      }
    );
  },

  getUnreadCount() {
    return apiRequest(`${API_CONFIG.endpoints.notifications}/unread-count`, {
      method: "GET",
    });
  },

  markRead(notificationId) {
    return apiRequest(
      `${API_CONFIG.endpoints.notifications}/${notificationId}/read`,
      {
        method: "PATCH",
      }
    );
  },
};
