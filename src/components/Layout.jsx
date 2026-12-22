import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";

// Every page that uses the Layout gets: Navbar on top, the page in the
// middle (<Outlet /> is where the page appears), and a footer at the bottom.
export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>
      <footer className="bg-dark text-white-50 text-center py-3">
        <small>Talabat clone - Web Engineering Project</small>
      </footer>
    </div>
  );
}
