export default function MenuItemCard({ item }) {
  return (
    <div className={`card shadow-sm ${item.isAvailable ? "" : "menu-unavailable"}`}>
      <div className="card-body d-flex align-items-center gap-3">
        <div className="menu-emoji">{item.emoji}</div>
        <div className="flex-grow-1">
          <h6 className="mb-1">{item.title}</h6>
          <p className="text-muted small mb-0">{item.description}</p>
        </div>
        <div className="text-end">
          <div className="fw-bold">{item.price} EGP</div>
          {!item.isAvailable && <span className="badge bg-secondary">Unavailable</span>}
        </div>
      </div>
    </div>
  );
}
