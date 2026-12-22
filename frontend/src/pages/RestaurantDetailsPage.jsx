import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getMenu, getRestaurant, getReviews } from "../api/restaurants";
import ConfirmModal from "../components/ConfirmModal";
import MenuItemCard from "../components/MenuItemCard";
import Rating from "../components/Rating";
import ReviewList from "../components/ReviewList";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useNotification } from "../context/NotificationContext";
import { formatPrice } from "../utils/format";

export default function RestaurantDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { restaurant: cartRestaurant, addItem } = useCart();
  const { notify } = useNotification();

  const [data, setData] = useState(null); // { restaurant, menu, reviews }
  const [error, setError] = useState("");
  const [itemToConfirm, setItemToConfirm] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [restaurant, menu, reviews] = await Promise.all([getRestaurant(id), getMenu(id), getReviews(id)]);
        setData({ restaurant, menu, reviews: reviews.reviews.items });
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [id]);

  if (error) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/">Back to restaurants</Link>
      </div>
    );
  }
  if (!data) return <Spinner />;

  const { restaurant, menu, reviews } = data;

  const addToCart = ({ menuItemId, title, price, imageUrl }) => {
    const { restaurantId, name, deliveryFee } = restaurant;
    addItem({ restaurantId, name, deliveryFee }, { menuItemId, title, price, imageUrl });
    notify("success", `${title} added to your cart`);
  };

  // The cart holds one restaurant at a time, so ask before replacing it
  const handleAdd = (item) => {
    if (cartRestaurant && cartRestaurant.restaurantId !== restaurant.restaurantId) setItemToConfirm(item);
    else addToCart(item);
  };

  return (
    <div className="container py-4">
      <Link to="/" className="small text-decoration-none">← All restaurants</Link>

      <header className="border-bottom pb-3 mt-2 mb-4">
        <h1 className="h2 mb-1">{restaurant.name}</h1>
        <p className="text-muted mb-1">{restaurant.cuisineCategory}</p>
        <p className="mb-0">
          <Rating average={restaurant.averageRating} count={restaurant.reviewsCount} />
          <span className="mx-2">·</span>
          {restaurant.estimatedDeliveryMinutes} min
          <span className="mx-2">·</span>
          {formatPrice(restaurant.deliveryFee)} delivery
        </p>
      </header>

      {!user && (
        <div className="alert alert-light border">
          <Link to="/login" state={{ from: location }}>Log in</Link> to order from this restaurant.
        </div>
      )}

      <h2 className="h4 mb-3">Menu</h2>
      {menu.length === 0 && <p className="text-muted">This restaurant has no menu items yet.</p>}
      <div className="row g-3">
        {menu.map((item) => (
          <div className="col-12 col-lg-6" key={item.menuItemId}>
            <MenuItemCard item={item} onAdd={user?.role === "Customer" ? handleAdd : undefined} />
          </div>
        ))}
      </div>

      <h2 className="h4 mt-5 mb-3">Reviews</h2>
      <ReviewList reviews={reviews} />

      <ConfirmModal
        show={Boolean(itemToConfirm)}
        title="Start a new cart?"
        message={`Your cart has items from ${cartRestaurant?.name}. Adding this item will replace them.`}
        confirmText="Start new cart"
        onConfirm={() => {
          addToCart(itemToConfirm);
          setItemToConfirm(null);
        }}
        onCancel={() => setItemToConfirm(null)}
      />
    </div>
  );
}
