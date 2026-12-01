import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // 1. Wait until AuthContext finishes checking localStorage
  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "#131B2B" }}>
        Loading session...
      </div>
    );
  }

  // 2. Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Check role authorization if allowedRoles are specified
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}