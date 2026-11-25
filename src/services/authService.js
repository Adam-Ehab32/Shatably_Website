import { apiRequest } from "./api.js";

export const authService = {
  login: (credentials) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  register: (data) => apiRequest("/auth/register", { method: "POST", body: JSON.stringify(data) }),
};
