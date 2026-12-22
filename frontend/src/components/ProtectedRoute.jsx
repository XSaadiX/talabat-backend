import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Guards a group of routes. Without `roles`, any logged-in user can enter.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container text-center py-5">
        <h1 className="h4">Access denied</h1>
        <p className="text-muted">Your account cannot open this page.</p>
        <Link to="/">Back to restaurants</Link>
      </div>
    );
  }

  return <Outlet />;
}
