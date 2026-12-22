// Visual tracker for the live status transitions: Pending → Preparing → OutForDelivery → Delivered
const steps = [
  { key: "Pending", label: "Received" },
  { key: "Preparing", label: "Preparing" },
  { key: "OutForDelivery", label: "On the way" },
  { key: "Delivered", label: "Delivered" },
];

export default function OrderProgress({ status }) {
  if (status === "Cancelled") {
    return <p className="small text-muted mb-0">This order was cancelled.</p>;
  }
  const current = steps.findIndex((s) => s.key === status);
  const pct = (current / (steps.length - 1)) * 100;

  return (
    <div>
      <div className="progress" style={{ height: 6 }} role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
      <div className="d-flex justify-content-between mt-1">
        {steps.map((s, i) => (
          <span key={s.key} className={`small ${i <= current ? "fw-semibold text-primary" : "text-muted"}`}>
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
