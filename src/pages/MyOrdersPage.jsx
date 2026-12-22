import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelOrder, getMyOrders } from "../api/orders";
import OrderCard from "../components/OrderCard";
import { useToast } from "../context/ToastContext";
import { getErrorMessages } from "../utils/format";

const POLL_MS = 10000; // refresh live status every 10 seconds

export default function MyOrdersPage() {
  const { notify } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const data = await getMyOrders();
      const list = Array.isArray(data) ? data : data.items || [];
      setOrders([...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setError("");
    } catch (err) {
      if (!silent) setError(getErrorMessages(err)[0]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  const handleCancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await cancelOrder(orderId);
      notify("Order cancelled.");
      load(true);
    } catch (err) {
      notify(getErrorMessages(err)[0], "danger");
      load(true); // status may have changed (e.g. restaurant already started preparing)
    }
  };

  // After a review is submitted, show it right away
  const handleReviewed = (orderId, review) =>
    setOrders((list) => list.map((o) => (o.orderId === orderId ? { ...o, review } : o)));

  return (
    <div className="container py-4" style={{ maxWidth: 820 }}>
      <h1 className="h4 mb-3">My orders</h1>

      {loading && <div className="text-muted">Loading your orders…</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-5">
          <p className="text-muted">You haven't ordered anything yet.</p>
          <Link to="/" className="btn btn-primary">Browse restaurants</Link>
        </div>
      )}

      {orders.map((o) => (
        <OrderCard key={o.orderId} order={o} onCancel={handleCancel} onReviewed={handleReviewed} />
      ))}
    </div>
  );
}
