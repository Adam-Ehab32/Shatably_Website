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

export const providerService = {
  // Search & Discovery
  list(params = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.providers}${buildQuery(params)}`,
      {
        method: "GET",
      },
    );
  },

  getById(providerId) {
    return apiRequest(`${API_CONFIG.endpoints.providers}/${providerId}`, {
      method: "GET",
    });
  },

  // Authenticated Provider Profile
  updateMe(payload) {
    return apiRequest(API_CONFIG.endpoints.providersMe, {
      method: "PATCH",
      body: payload,
    });
  },

  // Verification Documents (Provider)
  uploadMyDocs(files = []) {
    const formData = new FormData();
    files.slice(0, 5).forEach((file) => {
      formData.append("docs", file);
    });
    return apiRequest(API_CONFIG.endpoints.providerMyDocs, {
      method: "POST",
      body: formData,
    });
  },

  deleteMyDoc(docId) {
    return apiRequest(`${API_CONFIG.endpoints.providerMyDocs}/${docId}`, {
      method: "DELETE",
    });
  },

  // Portfolio (Public & Authenticated Provider CRUD)
  listPortfolio(providerId) {
    return apiRequest(
      `${API_CONFIG.endpoints.providers}/${providerId}/portfolio`,
      {
        method: "GET",
      },
    );
  },

  createPortfolioItem({ contract_id, title, description }, images = []) {
    const formData = new FormData();
    formData.append("contract_id", contract_id);
    formData.append("title", title);
    if (description) formData.append("description", description);
    images.slice(0, 10).forEach((file) => {
      formData.append("images", file);
    });
    return apiRequest(API_CONFIG.endpoints.providerMyPortfolio, {
      method: "POST",
      body: formData,
    });
  },

  updatePortfolioItem(pid, payload) {
    return apiRequest(`${API_CONFIG.endpoints.providerMyPortfolio}/${pid}`, {
      method: "PATCH",
      body: payload,
    });
  },

  deletePortfolioItem(pid) {
    return apiRequest(`${API_CONFIG.endpoints.providerMyPortfolio}/${pid}`, {
      method: "DELETE",
    });
  },

addPortfolioImages(pid, images = []) {
    const formData = new FormData();
    images.slice(0, 10).forEach((file) => {
      formData.append("images", file);
    });
    return apiRequest(
      `${API_CONFIG.endpoints.providerMyPortfolio}/${pid}/images`,
      {
        method: "POST",
        body: formData,
      },
    );
  },

deletePortfolioImage(pid, imageId) {
    return apiRequest(
      `${API_CONFIG.endpoints.providerMyPortfolio}/${pid}/images/${imageId}`,
      {
        method: "DELETE",
      },
    );
  },

  // Admin Verification Queue
listProviderDocs(providerId) {
    return apiRequest(`${API_CONFIG.endpoints.providers}/${providerId}/docs`, {
      method: "GET",
    });
  },

getProviderDocFileUrl(providerId, docId) {
    return `${API_CONFIG.baseUrl || ""}${API_CONFIG.endpoints.providers}/${providerId}/docs/${docId}/file`;
  },

updateDocStatus(providerId, { status, reason } = {}) {
    return apiRequest(
      `${API_CONFIG.endpoints.providers}/${providerId}/doc-status`,
      {
        method: "PATCH",
        body: {
          status,
          ...(reason ? { reason } : {}),
        },
      },
    );
  },
};
