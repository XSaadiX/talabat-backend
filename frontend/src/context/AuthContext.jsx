import { createContext, useContext, useState } from "react";
import * as authApi from "../api/auth";

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    const payload = JSON.parse(atob(localStorage.getItem("token").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp * 1000 > Date.now()) return JSON.parse(localStorage.getItem("user"));
  } catch {
    // no token, or a damaged one: treat as logged out
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return null;
}

export function AuthProvider({ children }) {
  // Start from localStorage so the user stays logged in after a refresh
  const [user, setUser] = useState(readSavedUser);

  const saveUser = (newUser) => {
    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
  };

  // Login and register both return { token, expiresAt, user }
  const startSession = (data) => {
    localStorage.setItem("token", data.token);
    saveUser(data.user);
    return data.user;
  };

  const login = async (email, password) => startSession(await authApi.login(email, password));

  const register = async (form) => startSession(await authApi.register(form));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, saveUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
