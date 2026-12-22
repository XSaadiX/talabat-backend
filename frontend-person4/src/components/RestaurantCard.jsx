import { Link } from "react-router-dom";

export default function RestaurantCard({ restaurant }) {
  return (
    <div className="card h-100 shadow-sm restaurant-card">
      <div className="restaurant-emoji bg-light text-center">{restaurant.emoji}</div>
      <div className="card-body">
        <h5 className="card-title mb-1">{restaurant.name}</h5>
        <p className="text-muted mb-2">{restaurant.cuisineCategory}</p>
        <div className="d-flex justify-content-between small">
          <span>⭐ {restaurant.rating}</span>
          <span>🕒 {restaurant.estimatedDeliveryMinutes} min</span>
          <span>🛵 {restaurant.deliveryFee} EGP</span>
        </div>
      </div>
      <div className="card-footer bg-white border-0 pb-3">
        <Link to={`/restaurants/${restaurant.restaurantId}`} className="btn btn-talabat w-100">
          View menu
        </Link>
      </div>
    </div>
  );
}
