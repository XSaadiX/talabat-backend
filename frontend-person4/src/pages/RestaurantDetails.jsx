import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getRestaurantById } from "../services/restaurantService.js";
import MenuItemCard from "../components/MenuItemCard.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function RestaurantDetails() {
  const { id } = useParams(); // the :id from the URL /restaurants/:id
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getRestaurantById(id)
      .then(setRestaurant)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}. <Link to="/">Back to restaurants</Link>
      </div>
    );
  }
  if (!restaurant) return <Spinner />;

  return (
    <>
      <Link to="/" className="text-decoration-none">← Back to restaurants</Link>

      <div className="card shadow-sm my-3">
        <div className="card-body d-flex align-items-center gap-3">
          <div className="details-emoji">{restaurant.emoji}</div>
          <div>
            <h2 className="mb-1">{restaurant.name}</h2>
            <p className="text-muted mb-2">{restaurant.cuisineCategory}</p>
            <span className="me-3">⭐ {restaurant.rating}</span>
            <span className="me-3">🕒 {restaurant.estimatedDeliveryMinutes} min</span>
            <span>🛵 {restaurant.deliveryFee} EGP delivery</span>
          </div>
        </div>
      </div>

      {!user && (
        <div className="alert alert-info">
          You are browsing as a guest. <Link to="/login">Log in</Link> to order.
        </div>
      )}

      <h4 className="mb-3">Menu</h4>
      {restaurant.menu.length === 0 ? (
        <p className="text-muted">This restaurant has no menu items yet.</p>
      ) : (
        <div className="d-grid gap-3">
          {restaurant.menu.map((item) => (
            <MenuItemCard key={item.menuItemId} item={item} />
          ))}
        </div>
      )}
    </>
  );
}
