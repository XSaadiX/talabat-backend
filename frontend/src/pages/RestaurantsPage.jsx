import { useEffect, useState } from "react";
import { getRestaurants } from "../api/restaurants";
import SearchBar from "../components/SearchBar";
import RestaurantCard from "../components/RestaurantCard";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";

const PAGE_SIZE = 9;
const NO_FILTERS = { search: "", maxFee: "", minRating: "" };

export default function RestaurantsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null); // { items, totalCount, ... }
  const [error, setError] = useState("");

  // Asks the API again when the filters or the page change. Waits 300 ms so it does not
  // send a request for every letter, and ignores an old answer that arrives late.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await getRestaurants({ ...filters, page, pageSize: PAGE_SIZE });
        if (cancelled) return;
        setResult(data);
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, page]);

  const handleFilters = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Restaurants</h1>
      <SearchBar filters={filters} onChange={handleFilters} />

      {error && <div className="alert alert-danger">{error}</div>}
      {!result && !error && <Spinner />}

      {result && result.items.length === 0 && (
        <div className="text-center text-muted py-5">
          <p>No restaurants match your search.</p>
          <button className="btn btn-outline-primary btn-sm" onClick={() => handleFilters(NO_FILTERS)}>
            Clear filters
          </button>
        </div>
      )}

      {result && (
        <>
          <div className="row g-4">
            {result.items.map((r) => (
              <div className="col-12 col-sm-6 col-lg-4" key={r.restaurantId}>
                <RestaurantCard restaurant={r} />
              </div>
            ))}
          </div>
          <Pagination page={page} totalCount={result.totalCount} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </div>
  );
}
