import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";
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

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <JobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/providers"
        element={
          <ProtectedRoute>
            <ProvidersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/feed"
        element={
          <ProtectedRoute>
            <JobFeedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/apply"
        element={
          <ProtectedRoute>
            <ApplyJobPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/invitations"
        element={
          <ProtectedRoute>
            <ProviderInvitationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/portfolio"
        element={
          <ProtectedRoute>
            <PortfolioVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/team"
        element={
          <ProtectedRoute>
            <TeamManagementPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contracts"
        element={
          <ProtectedRoute>
            <ContractsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/milestones"
        element={
          <ProtectedRoute>
            <MilestonesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <PaymentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <MessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/approvals"
        element={
          <ProtectedRoute>
            <AdminApprovalsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute>
            <AdminModerationReportsPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
