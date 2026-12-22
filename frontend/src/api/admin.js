import api from "./client";

// ---------- Statistics ----------
export const getStats = () => api.get("/admin/stats").then((r) => r.data);

// ---------- Restaurants ----------
export const getRestaurants = (page, pageSize, search) =>
  api.get("/admin/restaurants", { params: { page, pageSize, search } }).then((r) => r.data);

export const createRestaurant = (data) => api.post("/restaurants", data);

export const updateRestaurant = (id, data) => api.put(`/restaurants/${id}`, data);

export const setRestaurantActive = (id, isActive) =>
  api.patch(`/restaurants/${id}/active`, { isActive });

// ---------- Menu items ----------
export const getMenuItems = (restaurantId, page, pageSize, search) =>
  api
    .get(`/admin/restaurants/${restaurantId}/menu-items`, { params: { page, pageSize, search } })
    .then((r) => r.data);

export const createMenuItem = (restaurantId, data) =>
  api.post(`/restaurants/${restaurantId}/menu-items`, data);

export const updateMenuItem = (id, data) => api.put(`/menu-items/${id}`, data);

export const deleteMenuItem = (id) => api.delete(`/menu-items/${id}`);

// ---------- Orders ----------
export const getOrders = (page, pageSize, status) =>
  api
    .get("/admin/orders", { params: { page, pageSize, status: status || undefined } })
    .then((r) => r.data);

export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
