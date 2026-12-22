import { useCart } from "../context/CartContext";
import { money } from "../utils/format";

export default function CartItemRow({ item }) {
  const { setQuantity, removeItem } = useCart();

  return (
    <div className="d-flex align-items-center gap-3 py-3 border-bottom">
      {item.imageUrl ? (
        <img src={item.imageUrl} alt="" width="64" height="64" className="rounded object-fit-cover" />
      ) : (
        <div className="rounded bg-light" style={{ width: 64, height: 64 }} />
      )}

      <div className="flex-grow-1">
        <div className="fw-semibold">{item.title}</div>
        <div className="small text-muted">{money(item.price)} each</div>
      </div>

      <div className="input-group input-group-sm" style={{ width: "auto" }}>
        <button className="btn btn-outline-secondary" aria-label={`Decrease ${item.title}`}
          onClick={() => setQuantity(item.menuItemId, item.quantity - 1)}>−</button>
        <input
          className="form-control qty-input"
          type="number"
          min="1"
          max="99"
          value={item.quantity}
          aria-label={`Quantity of ${item.title}`}
          onChange={(e) => {
            const q = Math.min(99, parseInt(e.target.value, 10));
            if (!Number.isNaN(q)) setQuantity(item.menuItemId, q);
          }}
        />
        <button className="btn btn-outline-secondary" aria-label={`Increase ${item.title}`}
          disabled={item.quantity >= 99}
          onClick={() => setQuantity(item.menuItemId, item.quantity + 1)}>+</button>
      </div>

      <div className="fw-semibold text-end" style={{ minWidth: 90 }}>
        {money(item.price * item.quantity)}
      </div>

      <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(item.menuItemId)}>
        Remove
      </button>
    </div>
  );
}
