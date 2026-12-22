import Photo from "./Photo";
import { formatPrice } from "../utils/format";

// onAdd is only passed for customers. Guests and managers see the menu without the button.
export default function MenuItemCard({ item, onAdd }) {
  return (
    <div className={`card h-100 ${item.isAvailable ? "" : "menu-unavailable"}`}>
      <div className="card-body d-flex gap-3">
        <Photo src={item.imageUrl} name={item.title} className="menu-photo rounded" />
        <div className="flex-grow-1 d-flex flex-column">
          <h3 className="h6 mb-1">{item.title}</h3>
          <p className="text-muted small mb-2">{item.description}</p>
          <div className="d-flex justify-content-between align-items-center mt-auto">
            <span className="fw-semibold">{formatPrice(item.price)}</span>
            {!item.isAvailable ? (
              <span className="badge text-bg-secondary">Unavailable</span>
            ) : (
              onAdd && (
                <button className="btn btn-primary btn-sm" onClick={() => onAdd(item)} aria-label={`Add ${item.title} to cart`}>
                  Add to cart
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
