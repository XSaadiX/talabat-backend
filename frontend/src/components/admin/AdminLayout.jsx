import { NavLink, Outlet } from "react-router-dom";

const LINKS = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/restaurants", label: "Restaurants & Menu" },
  { to: "/admin/orders", label: "Orders & Revenue" },
];

// Side menu + the current management page (<Outlet />)
export default function AdminLayout() {
  return (
    <div className="container-fluid flex-grow-1 d-flex flex-column">
      <div className="row flex-grow-1">
        <aside className="col-md-3 col-lg-2 bg-white border-end py-4">
          <h6 className="text-uppercase text-muted px-3 mb-3">Management</h6>
          <ul className="nav nav-pills flex-column px-2">
            {LINKS.map((link) => (
              <li key={link.to} className="nav-item">
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link text-dark"
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>
        <main className="col-md-9 col-lg-10 py-4 px-4"><Outlet /></main>
      </div>
    </div>
  );
}
