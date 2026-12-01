import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { ROLES } from "../constants/roles.js";

import LandingPage from "../pages/LandingPage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import JobsPage from "../pages/JobsPage.jsx";
import ProvidersPage from "../pages/ProvidersPage.jsx";
import SettingsPage from "../pages/SettingsPage.jsx";

import JobFeedPage from "../pages/provider/JobFeedPage.jsx";
import ApplyJobPage from "../pages/provider/ApplyJobPage.jsx";
import ProviderInvitationsPage from "../pages/provider/ProviderInvitationsPage.jsx";
import PortfolioVerificationPage from "../pages/provider/PortfolioVerificationPage.jsx";
import TeamManagementPage from "../pages/provider/TeamManagementPage.jsx";

import ContractsPage from "../pages/workspace/ContractsPage.jsx";
import MilestonesPage from "../pages/workspace/MilestonesPage.jsx";
import PaymentsPage from "../pages/workspace/PaymentsPage.jsx";
import MessagesPage from "../pages/workspace/MessagesPage.jsx";
import NotificationsPage from "../pages/workspace/NotificationsPage.jsx";

import AdminApprovalsPage from "../pages/admin/AdminApprovalsPage.jsx";
import AdminModerationReportsPage from "../pages/admin/AdminModerationReportsPage.jsx";

const PROVIDER_ROLES = [ROLES.INDEPENDENT_WORKER, ROLES.CONTRACTING_COMPANY];
const CLIENT_ROLES = [ROLES.INDIVIDUAL_CLIENT, ROLES.ORGANIZATION_CLIENT];
const WORKSPACE_ROLES = [...CLIENT_ROLES, ...PROVIDER_ROLES];
const ADMIN_ROLES = [ROLES.ADMIN];

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />


        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
        <Route path="/providers" element={<ProtectedRoute><ProvidersPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        
        {/* Provider Routes */}
        <Route
          path="/provider/jobs"
          element={<ProtectedRoute allowedRoles={PROVIDER_ROLES}><JobFeedPage /></ProtectedRoute>}
        />
        <Route
          path="/provider/jobs/:postId/apply"
          element={<ProtectedRoute allowedRoles={PROVIDER_ROLES}><ApplyJobPage /></ProtectedRoute>}
        />
        <Route
          path="/provider/invitations"
          element={<ProtectedRoute allowedRoles={PROVIDER_ROLES}><ProviderInvitationsPage /></ProtectedRoute>}
        />
        <Route
          path="/provider/portfolio-verification"
          element={<ProtectedRoute allowedRoles={PROVIDER_ROLES}><PortfolioVerificationPage /></ProtectedRoute>}
        />
        <Route
          path="/provider/team"
          element={<ProtectedRoute allowedRoles={PROVIDER_ROLES}><TeamManagementPage /></ProtectedRoute>}
        />

        {/* Shared Workspace Routes */}
        <Route
          path="/contracts"
          element={<ProtectedRoute allowedRoles={WORKSPACE_ROLES}><ContractsPage /></ProtectedRoute>}
        />
        <Route
          path="/contracts/:contractId/milestones"
          element={<ProtectedRoute allowedRoles={WORKSPACE_ROLES}><MilestonesPage /></ProtectedRoute>}
        />
        <Route
          path="/contracts/:contractId/payments"
          element={<ProtectedRoute allowedRoles={WORKSPACE_ROLES}><PaymentsPage /></ProtectedRoute>}
        />
        <Route
          path="/messages"
          element={<ProtectedRoute allowedRoles={WORKSPACE_ROLES}><MessagesPage /></ProtectedRoute>}
        />
        <Route
          path="/messages/:chatId"
          element={<ProtectedRoute allowedRoles={WORKSPACE_ROLES}><MessagesPage /></ProtectedRoute>}
        />
        <Route
          path="/notifications"
          element={<ProtectedRoute allowedRoles={[...WORKSPACE_ROLES, ...ADMIN_ROLES]}><NotificationsPage /></ProtectedRoute>}
        />

        {/* Admin Routes */}
        <Route
          path="/admin/approvals"
          element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminApprovalsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/moderation-reports"
          element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminModerationReportsPage /></ProtectedRoute>}
        />
      </Routes>
    </BrowserRouter>
  );
}
