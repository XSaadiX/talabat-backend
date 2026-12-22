import api from "./client";

// data: { restaurantId, deliveryAddress, items: [{ menuItemId, quantity }] }
export const placeOrder = (data) => api.post("/orders", data).then((r) => r.data);

export const getMyOrders = (page, pageSize) =>
  api.get("/orders/my", { params: { page, pageSize } }).then((r) => r.data);

export const cancelOrder = (orderId) => api.put(`/orders/${orderId}/cancel`).then((r) => r.data);

export const submitReview = (orderId, data) =>
  api.post(`/orders/${orderId}/reviews`, data).then((r) => r.data);
