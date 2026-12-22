import api from "./client";

// Search and filters run on the server. Empty filters are left out of the query string.
export const getRestaurants = ({ search, maxFee, minRating, page, pageSize }) =>
  api
    .get("/restaurants", {
      params: {
        search: search || undefined,
        maxDeliveryFee: maxFee || undefined,
        minRating: minRating || undefined,
        page,
        pageSize,
      },
    })
    .then((r) => r.data);

export const getRestaurant = (id) => api.get(`/restaurants/${id}`).then((r) => r.data);

export const getMenu = (id) => api.get(`/restaurants/${id}/menu`).then((r) => r.data);

export const getReviews = (id, page = 1, pageSize = 5) =>
  api.get(`/restaurants/${id}/reviews`, { params: { page, pageSize } }).then((r) => r.data);
