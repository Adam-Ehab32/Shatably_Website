import { apiRequest } from "./api.js";
import { JOBS_PAGE_SIZE } from "../constants/jobs.js";

export const jobService = {
  
  
  getJobs: (filters = {}) => {
    const params = { page: 1, pageSize: JOBS_PAGE_SIZE, ...filters };
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) query.set(key, value);
    });
    return apiRequest(`/jobs?${query.toString()}`);
  },

  createJob: (jobData) =>
    apiRequest("/jobs", { method: "POST", body: JSON.stringify(jobData) }),
};
