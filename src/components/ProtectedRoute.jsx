import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Client-side route guard. roles = allowed roles, e.g. ["Customer"]
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container py-5 text-center">
        <h2 className="h4">Access denied</h2>
        <p className="text-muted">This page is only available to {roles.join(" / ")} accounts.</p>
      </div>
    );
  }
  return children;
}
