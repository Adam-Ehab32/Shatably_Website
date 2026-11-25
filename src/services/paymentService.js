import { apiRequest } from "./api.js";

export const paymentService = {
  uploadProof: (formData) => apiRequest("/payments/proof", { method: "POST", body: formData }),
};
