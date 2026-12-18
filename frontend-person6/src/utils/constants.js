export const OrderStatus = {
  Pending: "Pending",
  Preparing: "Preparing",
  OutForDelivery: "OutForDelivery",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

// Order of the happy-path flow, used by the tracker.
export const STATUS_FLOW = [
  OrderStatus.Pending,
  OrderStatus.Preparing,
  OrderStatus.OutForDelivery,
  OrderStatus.Delivered,
];

export const STATUS_LABELS = {
  Pending: "Pending",
  Preparing: "Preparing",
  OutForDelivery: "Out for delivery",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

export const STATUS_BADGE = {
  Pending: "bg-warning text-dark",
  Preparing: "bg-info text-dark",
  OutForDelivery: "bg-primary",
  Delivered: "bg-success",
  Cancelled: "bg-danger",
};

export const formatPrice = (value) =>
  `${Number(value ?? 0).toFixed(2)} EGP`;

export const formatDate = (value) =>
  value ? new Date(value).toLocaleString() : "";
