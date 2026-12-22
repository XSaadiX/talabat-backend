import api from "./axios";

// ⚠️ If your backend teammate used different routes, change them HERE only.

export const placeOrder = (payload) =>
  // payload: { restaurantId, deliveryAddress, items: [{ menuItemId, quantity }] }
  api.post("/orders", payload).then((r) => r.data);

export const getMyOrders = () => api.get("/orders/my").then((r) => r.data);

export const cancelOrder = (orderId) =>
  api.post(`/orders/${orderId}/cancel`).then((r) => r.data);

export const submitReview = (payload) =>
  // payload: { orderId, rating (1-5), comment }
  api.post("/reviews", payload).then((r) => r.data);
