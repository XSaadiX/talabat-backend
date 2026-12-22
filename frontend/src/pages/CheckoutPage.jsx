import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useNotification } from "../context/NotificationContext";
import { placeOrder } from "../api/orders";
import { getMenu, getRestaurant } from "../api/restaurants";
import OrderSummary from "../components/OrderSummary";
import { formatPrice } from "../utils/format";

export default function CheckoutPage() {
  const { restaurant, items, subtotal, deliveryFee, total, clearCart, refreshPrices } = useCart();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  // Prices may have changed since the items were added, so show the ones the API will charge
  const restaurantId = restaurant?.restaurantId;
  useEffect(() => {
    if (!restaurantId) return;
    Promise.all([getRestaurant(restaurantId), getMenu(restaurantId)])
      .then(([current, menu]) => refreshPrices(current, menu))
      .catch((err) => setServerError(err.message));
  }, [restaurantId]);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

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
      navigate("/my-orders");
      clearCart();
      notify("success", "Order placed. You can track it here.");
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Checkout</h1>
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
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setFieldError("");
                  }}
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
                      <span>{formatPrice(i.price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <OrderSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total}>
              {serverError && <div className="alert alert-danger py-2 mt-3 mb-0 small">{serverError}</div>}
              <button className="btn btn-primary w-100 mt-3" disabled={busy}>
                {busy ? "Placing order" : "Place order"}
              </button>
            </OrderSummary>
          </div>
        </div>
      </form>
    </div>
  );
}
