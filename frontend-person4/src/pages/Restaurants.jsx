import { useState, useEffect } from "react";
import { getRestaurants } from "../services/restaurantService.js";
import SearchBar from "../components/SearchBar.jsx";
import RestaurantCard from "../components/RestaurantCard.jsx";
import Spinner from "../components/Spinner.jsx";

export default function Restaurants() {
  // useState = data that, when changed, re-draws the screen
  const [filters, setFilters] = useState({ search: "", maxFee: "", minRating: "" });
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect = "run this code when something changes".
  // Here: every time the filters change, ask the service for new results.
  useEffect(() => {
    setLoading(true);
    getRestaurants(filters).then((data) => {
      setRestaurants(data);
      setLoading(false);
    });
  }, [filters]);

  return (
    <>
      <h2 className="mb-3">Restaurants</h2>
      <SearchBar filters={filters} onChange={setFilters} />

      {loading ? (
        <Spinner />
      ) : restaurants.length === 0 ? (
        <div className="alert alert-warning">No restaurants match your search.</div>
      ) : (
        <div className="row g-4">
          {restaurants.map((r) => (
            <div className="col-12 col-sm-6 col-lg-4" key={r.restaurantId}>
              <RestaurantCard restaurant={r} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
