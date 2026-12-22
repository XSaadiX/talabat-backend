import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

// Navbar + the current page (<Outlet />) + footer
export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1 d-flex flex-column">
        <Outlet />
      </main>
      <footer className="border-top bg-white text-muted text-center py-3">
        <small>Talabat, Web Engineering project</small>
      </footer>
    </div>
  );
}
