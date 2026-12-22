import { Link } from "react-router-dom";
import { getUserRole } from "../utils/auth";

// Conditional rendering (Lab 6): show the page only if the user has an allowed role,
// otherwise show a message instead of the page.
export default function ProtectedRoute({ roles, children }) {
  const role = getUserRole();

  if (!role) {
    return (
      <div className="container py-5 text-center">
        <h4>Please log in to continue</h4>
        <p className="text-muted">You need to be logged in to see this page.</p>
        <Link to="/login" className="btn btn-talabat">
          Go to login
        </Link>
      </div>
    );
  }

  if (roles && !roles.includes(role)) {
    return (
      <div className="container py-5 text-center">
        <h4>403 – Access denied</h4>
        <p className="text-muted">Your account ({role}) cannot open this page.</p>
        <Link to="/" className="btn btn-outline-dark">
          Back to home
        </Link>
      </div>
    );
  }

  return children;
}
