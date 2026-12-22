import { Link, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminRestaurantsPage from "./pages/admin/AdminRestaurantsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import { getUserRole } from "./utils/auth";

const ADMIN_ROLES = ["Admin", "RestaurantOwner"];

// Every admin page = role check + side menu + the page itself.
function AdminRoute({ children }) {
  return (
    <ProtectedRoute roles={ADMIN_ROLES}>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

// Temporary navbar so Person 6's pages can run alone.
// In the team project, use the shared Navbar (Person 4) and register the /admin routes in the shared App.
function DevNavbar() {
  const role = getUserRole();
  return (
    <nav className="navbar navbar-dark bg-dark">
      <div className="container-fluid px-4">
        <Link to="/" className="navbar-brand talabat-brand">
          Talabat
        </Link>
        {ADMIN_ROLES.includes(role) && (
          <Link to="/admin" className="btn btn-outline-warning">
            Admin
          </Link>
        )}
      </div>
    </nav>
  );
}

function Placeholder({ title }) {
  return (
    <div className="container py-5 text-center text-muted">
      <h4>{title}</h4>
      <p>This page belongs to another team member.</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <DevNavbar />
      <Routes>
        <Route path="/" element={<Placeholder title="Restaurants catalog (Person 4)" />} />
        <Route path="/login" element={<Placeholder title="Login (Person 4)" />} />

        <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
        <Route path="/admin/restaurants" element={<AdminRoute><AdminRestaurantsPage /></AdminRoute>} />
        <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
      </Routes>
    </>
  );
}
