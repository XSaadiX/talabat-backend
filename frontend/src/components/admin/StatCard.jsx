export default function StatCard({ label, value, accent = "text-dark" }) {
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body">
        <div className="text-muted small text-uppercase">{label}</div>
        <div className={`fs-3 fw-bold ${accent}`}>{value}</div>
      </div>
    </div>
  );
}
