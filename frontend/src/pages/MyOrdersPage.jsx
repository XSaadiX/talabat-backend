import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelOrder, getMyOrders } from "../api/orders";
import ConfirmModal from "../components/ConfirmModal";
import OrderCard from "../components/OrderCard";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import { useNotification } from "../context/NotificationContext";

const PAGE_SIZE = 5;
const REFRESH_EVERY_MS = 10000; // the status updates without reloading the page

export default function MyOrdersPage() {
  const { notify } = useNotification();
  const [result, setResult] = useState(null); // { items, totalCount, ... }
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setResult(await getMyOrders(page, PAGE_SIZE));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [page]);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [load]);

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await cancelOrder(toCancel.orderId);
      notify("success", `Order #${toCancel.orderId} cancelled`);
    } catch (err) {
      notify("error", err.message); // for example, the restaurant already started preparing it
    } finally {
      setCancelling(false);
      setToCancel(null);
      load();
    }
  };

  const handleReviewed = (orderId, review) =>
    setResult({ ...result, items: result.items.map((o) => (o.orderId === orderId ? { ...o, review } : o)) });

  return (
    <div className="container narrow py-4">
      <h1 className="h3 mb-3">My orders</h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {!result && !error && <Spinner />}

      {result && result.totalCount === 0 && (
        <div className="text-center py-5">
          <p className="text-muted">You haven't ordered anything yet.</p>
          <Link to="/" className="btn btn-primary">Browse restaurants</Link>
        </div>
      )}

      {result && (
        <>
          {result.items.map((order) => (
            <OrderCard key={order.orderId} order={order} onCancel={setToCancel} onReviewed={handleReviewed} />
          ))}
          <Pagination page={page} totalCount={result.totalCount} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}

      <ConfirmModal
        show={Boolean(toCancel)}
        title="Cancel this order?"
        message={toCancel ? `Order #${toCancel.orderId} from ${toCancel.restaurantName} will be cancelled.` : ""}
        confirmText="Cancel order"
        cancelText="Keep order"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}
