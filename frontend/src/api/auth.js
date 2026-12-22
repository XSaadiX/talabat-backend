import api from "./client";

export const login = (email, password) =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

export const register = (data) => api.post("/auth/register", data).then((r) => r.data);

export const getProfile = () => api.get("/auth/me").then((r) => r.data);

export const updateProfile = (data) => api.put("/auth/me", data).then((r) => r.data);

export const changePassword = (data) => api.put("/auth/me/password", data);
