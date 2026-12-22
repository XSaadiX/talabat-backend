import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePlaceholder from "./pages/HomePlaceholder";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import MyOrdersPage from "./pages/MyOrdersPage";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePlaceholder />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer-only routes (client-side guard; backend enforces roles too) */}
        <Route path="/cart" element={<ProtectedRoute roles={["Customer"]}><CartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute roles={["Customer"]}><CheckoutPage /></ProtectedRoute>} />
        <Route path="/my-orders" element={<ProtectedRoute roles={["Customer"]}><MyOrdersPage /></ProtectedRoute>} />

        <Route path="*" element={<div className="container py-5 text-center">Page not found.</div>} />
      </Routes>
    </>
  );
}
