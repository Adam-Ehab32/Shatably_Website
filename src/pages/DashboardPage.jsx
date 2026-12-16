import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES, normalizeRole } from "../constants/roles.js";
import ClientDashboard from "./Client/ClientDashboard.jsx";
import ProviderDashboard from "./provider/ProviderDashboard.jsx";

export default function DashboardPage() {
  const { user } = useAuth();
  const role = normalizeRole(user);

  if (role === ROLES.ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  return role === ROLES.PROVIDER ? <ProviderDashboard /> : <ClientDashboard />;
}