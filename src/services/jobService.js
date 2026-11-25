import { apiRequest } from "./api.js";

export const jobService = {
  getJobs: () => apiRequest("/jobs"),
  createJob: (jobData) => apiRequest("/jobs", { method: "POST", body: JSON.stringify(jobData) }),
};
