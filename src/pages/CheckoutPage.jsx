import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { placeOrder } from "../api/orders";
import OrderSummary from "../components/OrderSummary";
import { getErrorMessages, money } from "../utils/format";

export default function CheckoutPage() {
  const { restaurant, items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [serverErrors, setServerErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerErrors([]);

    if (address.trim().length < 10) {
      setFieldError("Enter a full delivery address (at least 10 characters).");
      return;
    }
    setFieldError("");
    setBusy(true);
    try {
      await placeOrder({
        restaurantId: restaurant.restaurantId,
        deliveryAddress: address.trim(),
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      });
      clearCart();
      notify("Order placed! You can track it here.");
      navigate("/my-orders");
    } catch (err) {
      setServerErrors(getErrorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <h1 className="h4 mb-3">Checkout</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card mb-3">
              <div className="card-body">
                <h2 className="h6">Delivery address</h2>
                <label htmlFor="address" className="form-label small text-muted">
                  Street, building, floor and apartment
                </label>
                <textarea
                  id="address"
                  rows={3}
                  className={`form-control ${fieldError ? "is-invalid" : ""}`}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 12 Tahrir St, Building 4, Floor 3, Apt 8, Dokki, Giza"
                />
                {fieldError && <div className="invalid-feedback">{fieldError}</div>}
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h2 className="h6">Your items from {restaurant?.name}</h2>
                <ul className="list-unstyled mb-0">
                  {items.map((i) => (
                    <li key={i.menuItemId} className="d-flex justify-content-between py-1">
                      <span>{i.quantity} × {i.title}</span>
                      <span>{money(i.price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <OrderSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total}>
              {serverErrors.map((m) => (
                <div key={m} className="alert alert-danger py-2 mt-3 mb-0 small">{m}</div>
              ))}
              <button className="btn btn-primary w-100 mt-3" disabled={busy}>
                {busy ? "Placing order…" : "Place order"}
              </button>
            </OrderSummary>
          </div>
        </div>
      </form>
    </div>
  );
}
