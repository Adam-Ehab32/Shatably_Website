import { API_CONFIG } from "./api.js";
import { apiRequest } from "./apiClient.js";

export const authService = {
  signupClient(payload) {
    return apiRequest(API_CONFIG.endpoints.signupClient, {
      method: "POST",
      body: payload,
    });
  },
  signupProvider(payload) {
    return apiRequest(API_CONFIG.endpoints.signupProvider, {
      method: "POST",
      body: payload,
    });
  },
  login(credentials) {
    return apiRequest(API_CONFIG.endpoints.login, {
      method: "POST",
      body: credentials,
    });
  },
  refresh() {
    return apiRequest(API_CONFIG.endpoints.refresh, {
      method: "POST",
    });
  },
  logout() {
    return apiRequest(API_CONFIG.endpoints.logout, {
      method: "POST",
    });
  },
  me() {
    return apiRequest(API_CONFIG.endpoints.me, {
      method: "GET",
    });
  },
  requestPasswordReset(email) {
    return apiRequest(API_CONFIG.endpoints.requestPasswordReset, {
      method: "POST",
      body: { email },
    });
  },
  resetPassword(payload) {
    return apiRequest(API_CONFIG.endpoints.resetPassword, {
      method: "POST",
      body: payload,
    });
  },
  changePassword(payload) {
    return apiRequest(API_CONFIG.endpoints.changePassword, {
      method: "POST",
      body: payload,
    });
  },
};
