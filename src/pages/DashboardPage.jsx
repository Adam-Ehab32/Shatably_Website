import { useAuth } from "../context/AuthContext.jsx";
import { ROLES } from "../constants/roles.js";
import ClientDashboard from "./Client/ClientDashboard.jsx";
import ProviderDashboard from "./provider/ProviderDashboard.jsx";

const PROVIDER_ROLES = [
  ROLES?.INDEPENDENT_WORKER || "INDEPENDENT_WORKER",
  ROLES?.CONTRACTING_COMPANY || "CONTRACTING_COMPANY",
  ROLES?.TEAM || "TEAM",
];

export default function DashboardPage() {
  const { user } = useAuth();
  const isProvider = PROVIDER_ROLES.includes(user?.role);

  return isProvider ? <ProviderDashboard /> : <ClientDashboard />;
}
