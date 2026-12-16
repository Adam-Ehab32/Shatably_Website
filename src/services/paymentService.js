import { apiRequest } from "./apiClient.js";

export const paymentService = {
  getWallet() {
    return apiRequest("/wallet");
  },
  transferPayout(payload) {
    return apiRequest("/wallet/payouts", { method: "POST", body: payload });
  },
};
