import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand bg-white border-bottom">
      <div className="container">
        <Link className="navbar-brand fw-bold text-primary" to="/">Talabat</Link>
        <ul className="navbar-nav me-auto">
          {user?.role === "Customer" && (
            <li className="nav-item">
              <NavLink className="nav-link" to="/my-orders">My orders</NavLink>
            </li>
          )}
        </ul>
        <div className="d-flex align-items-center gap-3">
          {user?.role === "Customer" && (
            <Link to="/cart" className="btn btn-outline-primary btn-sm position-relative">
              Cart
              {count > 0 && (
                <span className="badge text-bg-primary ms-2">{count}</span>
              )}
            </Link>
          )}
          {user ? (
            <>
              <span className="small text-muted d-none d-sm-inline">{user.fullName}</span>
              <button className="btn btn-sm btn-light border" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link className="btn btn-sm btn-primary" to="/login">Log in</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
