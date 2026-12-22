import { STATUS_BADGE, STATUS_LABELS } from "../utils/orderStatus";

export default function OrderStatusBadge({ status }) {
  return <span className={`badge ${STATUS_BADGE[status]}`}>{STATUS_LABELS[status]}</span>;
}
