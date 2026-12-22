import { Link } from "react-router-dom";
import Photo from "./Photo";
import Rating from "./Rating";
import { formatPrice } from "../utils/format";

export default function RestaurantCard({ restaurant }) {
  return (
    <div className="card h-100 restaurant-card">
      <Photo src={restaurant.coverImageUrl} name={restaurant.name} className="card-img-top restaurant-photo" />
      <div className="card-body">
        <div className="d-flex justify-content-between gap-2">
          <h2 className="h5 card-title mb-1">
            <Link to={`/restaurants/${restaurant.restaurantId}`} className="stretched-link text-reset text-decoration-none">
              {restaurant.name}
            </Link>
          </h2>
          <small className="text-nowrap pt-1">
            <Rating average={restaurant.averageRating} count={restaurant.reviewsCount} />
          </small>
        </div>
        <p className="text-muted mb-2">{restaurant.cuisineCategory}</p>
        <p className="small mb-0">
          {restaurant.estimatedDeliveryMinutes} min · {formatPrice(restaurant.deliveryFee)} delivery
        </p>
      </div>
    </div>
  );
}
