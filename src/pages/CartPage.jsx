import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import CartItemRow from "../components/CartItemRow";
import OrderSummary from "../components/OrderSummary";

export default function CartPage() {
  const { restaurant, items, subtotal, deliveryFee, total, clearCart, addItem } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h4">Your cart is empty</h1>
        <p className="text-muted">Pick a restaurant and add something you like.</p>
        <Link to="/" className="btn btn-primary">Browse restaurants</Link>

        {import.meta.env.DEV && (
          <div className="mt-4">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                const r = { restaurantId: 1, name: "Demo Restaurant", deliveryFee: 15 };
                addItem(r, { menuItemId: 1, title: "Chicken Shawarma", price: 85, imageUrl: "" }, 2);
                addItem(r, { menuItemId: 2, title: "French Fries", price: 30, imageUrl: "" }, 1);
              }}
            >
              Add demo items (dev only)
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 mb-0">Your cart{restaurant && <span className="text-muted fw-normal"> · {restaurant.name}</span>}</h1>
        <button className="btn btn-sm btn-outline-danger" onClick={clearCart}>Clear cart</button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body py-0">
              {items.map((item) => (
                <CartItemRow key={item.menuItemId} item={item} />
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <OrderSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total}>
            <button className="btn btn-primary w-100 mt-3" onClick={() => navigate("/checkout")}>
              Go to checkout
            </button>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
