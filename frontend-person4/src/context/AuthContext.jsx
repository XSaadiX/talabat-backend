import { createContext, useContext, useState } from "react";
import * as authService from "../services/authService.js";

// A "context" lets every component know who is logged in,
// without passing props down through all the components.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // start from localStorage so the user stays logged in after refresh
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("talabat_user");
    return saved ? JSON.parse(saved) : null;
  });

  function saveUser(u) {
    setUser(u);
    if (u) localStorage.setItem("talabat_user", JSON.stringify(u));
    else localStorage.removeItem("talabat_user");
  }

  async function login(email, password) {
    saveUser(await authService.login({ email, password }));
  }

  async function signup(fullName, email, password) {
    saveUser(await authService.signup({ fullName, email, password }));
  }

  function logout() {
    saveUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// small helper so components can write:  const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
