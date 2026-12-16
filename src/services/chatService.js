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

export const chatService = {
  list() {
    return apiRequest(API_CONFIG.endpoints.chats, {
      method: "GET",
    });
  },

  openChat(payload) {
    return apiRequest(API_CONFIG.endpoints.chats, {
      method: "POST",
      body: payload,
    });
  },

  getMessages(chatId, params = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.chats}/${chatId}/messages${buildQuery(params)}`,
      {
        method: "GET",
      }
    );
  },

  sendMessage(chatId, content) {
    return apiRequest(`${API_CONFIG.endpoints.chats}/${chatId}/messages`, {
      method: "POST",
      body: { content },
    });
  },

  markRead(chatId) {
    return apiRequest(`${API_CONFIG.endpoints.chats}/${chatId}/read`, {
      method: "PATCH",
    });
  },
};
