// Helpers for the JWT that the login page (Person 4) saves in localStorage.
// The login response is { token, expiresAt, user:{ role, ... } }.
// The login page must save: localStorage "token" = token, "user" = JSON of user.
// Lab 7: the JWT payload is NOT encrypted, it is only Base64 – so we can read it.

const ROLE_CLAIM = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

export function getToken() {
  return localStorage.getItem("token");
}

export function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch (error) {
    return null;
  }
}

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    return null;
  }
}

// Returns "Customer", "RestaurantOwner", "Admin" or null (not logged in / token expired).
export function getUserRole() {
  const token = getToken();
  if (!token) return null;

  const payload = parseJwt(token);
  if (!payload) return null;
  if (payload.exp && payload.exp * 1000 < Date.now()) return null;

  // Prefer the token itself, fall back to the saved user object from the login response.
  const role = payload.role || payload[ROLE_CLAIM] || (getSavedUser() || {}).role;
  return Array.isArray(role) ? role[0] : role || null;
}
