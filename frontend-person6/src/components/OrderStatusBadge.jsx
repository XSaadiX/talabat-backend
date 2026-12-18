import { STATUS_BADGE, STATUS_LABELS } from "../utils/constants";

export default function OrderStatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_BADGE[status] || "bg-secondary"}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}
