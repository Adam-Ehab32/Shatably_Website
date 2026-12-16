// const envBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000")
//   .trim()
//   .replace(/\/+$/, "");

const envBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");

export const API_CONFIG = {
  baseUrl: envBaseUrl,
  endpoints: {
    signupClient: "/api/v1/auth/signup/client",
    signupProvider: "/api/v1/auth/signup/provider",
    login: "/api/v1/auth/login",
    refresh: "/api/v1/auth/refresh",
    logout: "/api/v1/auth/logout",
    me: "/api/v1/auth/me",
    requestPasswordReset: "/api/v1/auth/request-password-reset",
    resetPassword: "/api/v1/auth/reset-password",
    changePassword: "/api/v1/auth/change-password",
    usersMe: "/api/v1/users/me",
    users: "/api/v1/users",
    providers: "/api/v1/providers",
    jobs: "/api/v1/posts",
    proposals: "/api/v1/applications",
    invitations: "/api/v1/invitations",
    contracts: "/api/v1/contracts",
    milestones: "/api/v1/contracts",
    payments: "/api/v1/payments",
    wallet: "/api/v1/payments",
    chats: "/api/v1/chats",
    notifications: "/api/v1/notifications",
    reviews: "/api/v1/reviews",
    adminAdmins: "/api/v1/admin/admins",
    adminStats: "/api/v1/admin/stats",
    adminReports: "/api/v1/admin/reports",
  },
};
