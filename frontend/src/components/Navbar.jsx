import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, clearCart } = useCart();
  const navigate = useNavigate();

  const isCustomer = user?.role === "Customer";
  const isManager = user && !isCustomer;

  const handleLogout = () => {
    logout();
    clearCart();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-brand sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold fs-3" to="/">talabat</Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>Restaurants</NavLink>
            </li>
            {isCustomer && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/my-orders">My orders</NavLink>
              </li>
            )}
            {isManager && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin">Management</NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {isCustomer && (
              <Link className="btn btn-light btn-sm" to="/cart">
                Cart{count > 0 && <span className="badge text-bg-dark ms-2">{count}</span>}
              </Link>
            )}
            {user ? (
              <>
                <NavLink className="nav-link text-white px-2" to="/profile">{user.fullName}</NavLink>
                <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm" to="/login">Log in</Link>
                <Link className="btn btn-light btn-sm" to="/register">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
