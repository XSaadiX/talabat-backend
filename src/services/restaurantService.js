import { restaurants } from "../data/restaurants.js";

// MOCK API. Each function returns a Promise, exactly like fetch() would.
// Later, swap the body with e.g.:
//   const res = await fetch(`/api/restaurants?search=${search}&cuisine=...`);
//   return res.json();

const fakeDelay = (data) => new Promise((resolve) => setTimeout(() => resolve(data), 300));

// Search by name OR cuisine, filter by max delivery fee and min rating
export async function getRestaurants({ search = "", maxFee = "", minRating = "" } = {}) {
  const text = search.trim().toLowerCase();

  const result = restaurants.filter((r) => {
    if (!r.isActive) return false; // guests only see active restaurants
    const matchesText =
      r.name.toLowerCase().includes(text) || r.cuisineCategory.toLowerCase().includes(text);
    const matchesFee = maxFee === "" || r.deliveryFee <= Number(maxFee);
    const matchesRating = minRating === "" || r.rating >= Number(minRating);
    return matchesText && matchesFee && matchesRating;
  });

  return fakeDelay(result);
}

export async function getRestaurantById(id) {
  const found = restaurants.find((r) => r.restaurantId === Number(id) && r.isActive);
  if (!found) throw new Error("Restaurant not found");
  return fakeDelay(found);
}
