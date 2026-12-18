import { apiFetch } from "./api";

// Query string parameters are used for search + pagination + filtering (Lab 4).
// HTTP verbs: GET read, POST create, PUT full update, PATCH partial update, DELETE remove.

// ---------- Statistics ----------
export const getStats = () => apiFetch("/admin/stats");

// ---------- Restaurants ----------
export const getRestaurants = (page, pageSize, search) =>
  apiFetch(
    `/admin/restaurants?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}`
  );

export const createRestaurant = (data) =>
  apiFetch("/restaurants", { method: "POST", body: data });

export const updateRestaurant = (id, data) =>
  apiFetch(`/restaurants/${id}`, { method: "PUT", body: data });

export const setRestaurantActive = (id, isActive) =>
  apiFetch(`/restaurants/${id}/active`, { method: "PATCH", body: { isActive } });

// ---------- Menu items ----------
export const getMenuItems = (restaurantId, page, pageSize, search) =>
  apiFetch(
    `/admin/restaurants/${restaurantId}/menu-items?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}`
  );

export const createMenuItem = (restaurantId, data) =>
  apiFetch(`/restaurants/${restaurantId}/menu-items`, { method: "POST", body: data });

export const updateMenuItem = (id, data) =>
  apiFetch(`/menu-items/${id}`, { method: "PUT", body: data });

export const deleteMenuItem = (id) =>
  apiFetch(`/menu-items/${id}`, { method: "DELETE" });

// ---------- Orders ----------
export const getOrders = (page, pageSize, status) =>
  apiFetch(`/admin/orders?page=${page}&pageSize=${pageSize}&status=${status}`);

export const updateOrderStatus = (id, status) =>
  apiFetch(`/orders/${id}/status`, { method: "PATCH", body: { status } });
