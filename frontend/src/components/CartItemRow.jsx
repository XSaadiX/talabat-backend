import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

const MAX_QUANTITY = 50; // same limit as the API

export default function CartItemRow({ item }) {
  const { setQuantity, removeItem } = useCart();

  return (
    <div className="cart-row d-flex flex-wrap align-items-center gap-3 py-3">
      {item.imageUrl ? (
        <img src={item.imageUrl} alt="" className="cart-thumb rounded" />
      ) : (
        <div className="cart-thumb rounded bg-light border" />
      )}

      <div className="flex-grow-1">
        <div className="fw-semibold">{item.title}</div>
        <div className="small text-muted">{formatPrice(item.price)} each</div>
      </div>

      <div className="input-group input-group-sm w-auto flex-nowrap">
        <button className="btn btn-outline-secondary" aria-label={`Decrease ${item.title}`}
          onClick={() => setQuantity(item.menuItemId, item.quantity - 1)}>−</button>
        <input
          className="form-control qty-input"
          type="number"
          min="1"
          max={MAX_QUANTITY}
          value={item.quantity}
          aria-label={`Quantity of ${item.title}`}
          onChange={(e) => {
            const q = Math.min(MAX_QUANTITY, parseInt(e.target.value, 10));
            if (!Number.isNaN(q)) setQuantity(item.menuItemId, q);
          }}
        />
        <button className="btn btn-outline-secondary" aria-label={`Increase ${item.title}`}
          disabled={item.quantity >= MAX_QUANTITY}
          onClick={() => setQuantity(item.menuItemId, item.quantity + 1)}>+</button>
      </div>

      <div className="cart-line-total fw-semibold text-end">
        {formatPrice(item.price * item.quantity)}
      </div>

      <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(item.menuItemId)}>
        Remove
      </button>
    </div>
  );
}
