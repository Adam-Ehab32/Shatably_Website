import { apiRequest } from "./api.js";

export const contractService = {
  getContracts: () => apiRequest("/contracts"),
};
