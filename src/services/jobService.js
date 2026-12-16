import { API_CONFIG } from "./api.js";
import { apiRequest } from "./apiClient.js";

function buildQueryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const jobService = {
  list(params = {}) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}${buildQueryString(params)}`, {
      method: "GET",
    });
  },

  recommended() {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/recommended`, {
      method: "GET",
    });
  },

  getById(postId) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}`, {
      method: "GET",
    });
  },

  create(payload, photos = []) {
    if (Array.isArray(photos) && photos.length > 0) {
      const formData = new FormData();
      formData.append("title", payload.title);
      if (payload.description) formData.append("description", payload.description);
      formData.append("property_type", payload.property_type);
      if (payload.property_space) formData.append("property_space", payload.property_space);
      formData.append("location", payload.location);
      if (payload.budget !== undefined && payload.budget !== "") {
        formData.append("budget", String(payload.budget));
      }
      formData.append("trades", JSON.stringify(payload.trades || []));
      photos.slice(0, 10).forEach((file) => {
        formData.append("photos", file);
      });

      return apiRequest(API_CONFIG.endpoints.jobs, {
        method: "POST",
        body: formData,
      });
    }

    return apiRequest(API_CONFIG.endpoints.jobs, {
      method: "POST",
      body: payload,
    });
  },

  update(postId, payload) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(postId, { status, reason } = {}) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}/status`, {
      method: "PATCH",
      body: {
        status,
        ...(reason ? { reason } : {}),
      },
    });
  },

  addPhotos(postId, photos = []) {
    const formData = new FormData();
    photos.slice(0, 10).forEach((file) => {
      formData.append("photos", file);
    });

    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}/photos`, {
      method: "POST",
      body: formData,
    });
  },

  deletePhoto(postId, photoId) {
    return apiRequest(`${API_CONFIG.endpoints.jobs}/${postId}/photos/${photoId}`, {
      method: "DELETE",
    });
  },
};
