import { useEffect, useMemo, useState } from "react";
import { getStats } from "../../services/adminService";
import { useNotification } from "../../context/NotificationContext";
import StatCard from "../../components/admin/StatCard";
import BarChart from "../../components/admin/BarChart";
import { OrderStatus, STATUS_FLOW, STATUS_LABELS, formatPrice } from "../../utils/constants";

export default function AdminDashboardPage() {
  const { notify } = useNotification();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Runs once when the page appears (useEffect with [] – Lab 6).
  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getStats();
        setStats(data);
      } catch (error) {
        notify("error", error.message);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [notify]);

  // useMemo: only recalculated when `stats` changes (Lab 6).
  const statusData = useMemo(() => {
    if (!stats) return [];
    return [...STATUS_FLOW, OrderStatus.Cancelled].map((status) => ({
      label: STATUS_LABELS[status],
      value: stats.ordersByStatus[status] || 0,
    }));
  }, [stats]);

  const revenueData = useMemo(() => {
    if (!stats) return [];
    return stats.revenueByRestaurant.map((r) => ({
      label: r.name,
      value: Number(r.revenue),
    }));
  }, [stats]);

  // reduce(): find the restaurant with the highest revenue (Lab 4).
  const topRestaurant = useMemo(() => {
    if (!stats || stats.revenueByRestaurant.length === 0) return null;
    return stats.revenueByRestaurant.reduce((best, r) => (r.revenue > best.revenue ? r : best));
  }, [stats]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }

  if (!stats) {
    return <div className="alert alert-warning">Statistics are not available right now.</div>;
  }

  return (
    <>
      <h3 className="mb-4">Dashboard</h3>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard label="Total revenue" value={formatPrice(stats.totalRevenue)} accent="text-success" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Total orders" value={stats.totalOrders} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Pending orders" value={stats.pendingOrders} accent="text-warning" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Active restaurants" value={stats.activeRestaurants} />
        </div>
      </div>

      {topRestaurant && (
        <div className="alert alert-light border mb-4">
          Top restaurant by revenue: <strong>{topRestaurant.name}</strong> (
          {formatPrice(topRestaurant.revenue)})
        </div>
      )}

      <div className="row g-4">
        <div className="col-xl-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">Orders by status</h5>
              <BarChart data={statusData} />
            </div>
          </div>
        </div>
        <div className="col-xl-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">Revenue by restaurant</h5>
              <BarChart data={revenueData} formatValue={formatPrice} emptyText="No revenue recorded yet" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
