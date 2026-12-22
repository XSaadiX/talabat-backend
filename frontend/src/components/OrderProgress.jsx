import { OrderStatus, STATUS_FLOW, STATUS_LABELS } from "../utils/orderStatus";

// Shows how far the order got: Pending, Preparing, Out for delivery, Delivered
export default function OrderProgress({ status }) {
  if (status === OrderStatus.Cancelled) {
    return <p className="small text-muted mb-0">This order was cancelled.</p>;
  }

  const current = STATUS_FLOW.indexOf(status);

  return (
    <ol className="order-progress list-unstyled row g-2 mb-0">
      {STATUS_FLOW.map((step, i) => (
        <li key={step} className="col" aria-current={i === current ? "step" : undefined}>
          <div className={`order-progress-bar ${i <= current ? "done" : ""}`} />
          <span className={`small ${i <= current ? "fw-semibold" : "text-muted"}`}>
            {STATUS_LABELS[step]}
          </span>
        </li>
      ))}
    </ol>
  );
}
