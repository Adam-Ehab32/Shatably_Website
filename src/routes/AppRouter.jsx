import { Link, Route, Routes } from "react-router-dom";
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
import ProposalsPage from "../pages/workspace/ProposalsPage.jsx";
import ContractsPage from "../pages/workspace/ContractsPage.jsx";
import MilestonesPage from "../pages/workspace/MilestonesPage.jsx";
import PaymentsPage from "../pages/workspace/PaymentsPage.jsx";
import MessagesPage from "../pages/workspace/MessagesPage.jsx";
import ActivityPage from "../pages/workspace/ActivityPage.jsx";
import AdminOverviewPage from "../pages/admin/AdminOverviewPage.jsx";
import AdminApprovalsPage from "../pages/admin/AdminApprovalsPage.jsx";
import AdminModerationReportsPage from "../pages/admin/AdminModerationReportsPage.jsx";

function NotFoundRoute() {
  return (
    <section className="sh-card max-w-lg mx-auto my-12 text-center space-y-3">
      <h1 className="text-xl font-bold text-[#374151] m-0">الصفحة غير موجودة</h1>
      <p className="text-sm text-[#4B5563] m-0">
        الرابط الذي تحاول الوصول إليه غير متاح أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو لوحة التحكم.
      </p>
      <div className="flex gap-2 justify-center flex-wrap pt-2">
        <Link to="/" className="sh-btn">
          الرئيسية
        </Link>
        <Link to="/dashboard" className="sh-btn sh-btn--bronze">
          لوحة التحكم
        </Link>
      </div>
    </section>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public & Discovery Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/providers" element={<ProvidersPage />} />

      {/* Authenticated Workspace Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/proposals"
        element={
          <ProtectedRoute>
            <ProposalsPage />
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

      {/* Provider Routes */}
      <Route
        path="/provider/feed"
        element={
          <ProtectedRoute>
            <JobFeedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/jobs/:jobId/apply"
        element={
          <ProtectedRoute>
            <ApplyJobPage />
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

      {/* Execution, Ledger & Communication Routes */}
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
        path="/activity"
        element={
          <ProtectedRoute>
            <ActivityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <ActivityPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Governance Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminOverviewPage />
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

      <Route path="*" element={<NotFoundRoute />} />
    </Routes>
  );
}