const styles = {
  Pending: "text-bg-warning",
  Preparing: "text-bg-info",
  OutForDelivery: "text-bg-primary",
  Delivered: "text-bg-success",
  Cancelled: "text-bg-secondary",
};
const labels = {
  Pending: "Pending",
  Preparing: "Preparing",
  OutForDelivery: "Out for delivery",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

export default function OrderStatusBadge({ status }) {
  return <span className={`badge ${styles[status] || "text-bg-light"}`}>{labels[status] || status}</span>;
}
