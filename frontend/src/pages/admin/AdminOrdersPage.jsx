import { useEffect, useState } from "react";
import { getOrders, getStats, updateOrderStatus } from "../../api/admin";
import { useNotification } from "../../context/NotificationContext";
import StatCard from "../../components/admin/StatCard";
import Pagination from "../../components/Pagination";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import { formatDate, formatPrice } from "../../utils/format";
import { OrderStatus, STATUS_LABELS } from "../../utils/orderStatus";

const PAGE_SIZE = 10;
const REFRESH_EVERY_MS = 10000;

const NEXT_STATUS = {
  [OrderStatus.Pending]: OrderStatus.Preparing,
  [OrderStatus.Preparing]: OrderStatus.OutForDelivery,
  [OrderStatus.OutForDelivery]: OrderStatus.Delivered,
};

const FILTER_OPTIONS = ["", ...Object.values(OrderStatus)];

export default function AdminOrdersPage() {
  const { notify } = useNotification();

  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let cancelled = false; // ignores an old answer after the page or filter changed
    const loadOrders = async (showSpinner) => {
      if (showSpinner) setLoading(true);
      try {
        const ordersData = await getOrders(page, PAGE_SIZE, statusFilter);
        const statsData = await getStats();
        if (cancelled) return;
        setOrders(ordersData.items);
        setTotalCount(ordersData.totalCount);
        setStats(statsData);
      } catch (error) {
        if (showSpinner && !cancelled) notify("error", error.message);
      } finally {
        if (showSpinner && !cancelled) setLoading(false);
      }
    };

    loadOrders(true);
    const timer = setInterval(() => loadOrders(false), REFRESH_EVERY_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [page, statusFilter, notify]);

  const handleAdvance = async (order) => {
    const next = NEXT_STATUS[order.status];
    setUpdatingId(order.orderId);
    try {
      await updateOrderStatus(order.orderId, next);
      notify("success", `Order #${order.orderId} is now ${STATUS_LABELS[next]}`);
      setOrders((list) => list.map((o) => (o.orderId === order.orderId ? { ...o, status: next } : o)));
      setStats(await getStats());
    } catch (error) {
      notify("error", error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFilterChange = (e) => {
    setPage(1);
    setStatusFilter(e.target.value);
  };

  return (
    <>
      <h3 className="mb-3">Orders &amp; Revenue</h3>

      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <StatCard
            label="Total revenue"
            value={stats ? formatPrice(stats.totalRevenue) : "—"}
            accent="text-success"
          />
        </div>
        <div className="col-sm-4">
          <StatCard label="Total orders" value={stats ? stats.totalOrders : "—"} />
        </div>
        <div className="col-sm-4">
          <StatCard label="Awaiting action" value={stats ? stats.pendingOrders : "—"} accent="text-primary" />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          Incoming orders <small className="text-muted fs-6">(refreshes every 10 seconds)</small>
        </h5>
        <select
          className="form-select w-auto"
          value={statusFilter}
          onChange={handleFilterChange}
          aria-label="Filter by status"
        >
          {FILTER_OPTIONS.map((status) => (
            <option key={status || "all"} value={status}>
              {status ? STATUS_LABELS[status] : "All statuses"}
            </option>
          ))}
        </select>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Restaurant</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Placed</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    <div className="spinner-border spinner-border-sm text-primary" role="status" />
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-4">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const next = NEXT_STATUS[order.status];
                  return (
                    <tr key={order.orderId}>
                      <td className="fw-semibold">{order.orderId}</td>
                      <td>{order.restaurantName}</td>
                      <td>
                        <div>{order.customerName}</div>
                        <small className="text-muted">{order.deliveryAddress}</small>
                      </td>
                      <td>
                        {order.items.map((item) => (
                          <div key={item.orderItemId} className="small">
                            {item.quantity} × {item.title}
                          </div>
                        ))}
                      </td>
                      <td>{formatPrice(order.totalPrice)}</td>
                      <td className="small">{formatDate(order.createdAt)}</td>
                      <td>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="text-end">
                        {next ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            disabled={updatingId === order.orderId}
                            onClick={() => handleAdvance(order)}
                          >
                            {updatingId === order.orderId ? "Updating..." : `Mark ${STATUS_LABELS[next]}`}
                          </button>
                        ) : (
                          <span className="text-muted small">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} totalCount={totalCount} pageSize={PAGE_SIZE} onChange={setPage} />
    </>
  );
}
