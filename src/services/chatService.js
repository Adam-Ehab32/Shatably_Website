import { apiRequest } from "./apiClient.js";

export const chatService = {
  getMessages(roomId) {
    return apiRequest(`/chats/${roomId}/messages`);
  },
  sendMessage(roomId, text) {
    return apiRequest(`/chats/${roomId}/messages`, {
      method: "POST",
      body: { text },
    });
  },
};
