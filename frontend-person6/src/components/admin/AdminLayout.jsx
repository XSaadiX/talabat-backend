import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/restaurants", label: "Restaurants & Menu" },
  { to: "/admin/orders", label: "Orders & Revenue" },
];

// Side menu + page content. The page is passed as `children` (props, Lab 5).
export default function AdminLayout({ children }) {
  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-md-3 col-lg-2 bg-white border-end min-vh-100 py-4">
          <h6 className="text-uppercase text-muted px-3 mb-3">Management</h6>
          <ul className="nav nav-pills flex-column px-2">
            {LINKS.map((link) => (
              <li key={link.to} className="nav-item">
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    isActive ? "nav-link active admin-nav-active" : "nav-link text-dark"
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>
        <main className="col-md-9 col-lg-10 py-4 px-4">{children}</main>
      </div>
    </div>
  );
}
