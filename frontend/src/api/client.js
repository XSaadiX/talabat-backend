import axios from "axios";
import { getErrorMessages, getFieldErrors } from "../utils/errors";

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

// Send the JWT with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 on login means a wrong password. Anywhere else the session has expired.
    const isLogin = error.config?.url === "/auth/login";
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/login");
    }

    error.fieldErrors = getFieldErrors(error);
    error.message = getErrorMessages(error).join(" ");
    return Promise.reject(error);
  }
);

export default api;
