import { getToken } from "../utils/auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Converts the API validation errors { "Email": ["msg1", "msg2"] }
// into { email: "msg1" } so each message can be shown under its own field.
function toFieldErrors(errors) {
  const result = {};
  Object.keys(errors).forEach((key) => {
    const field = key.charAt(0).toLowerCase() + key.slice(1);
    const messages = errors[key];
    result[field] = Array.isArray(messages) ? messages[0] : String(messages);
  });
  return result;
}

// One place for every HTTP request (Lab 4: Fetch API + async/await + try/catch).
// - sends the JWT in the Authorization header (Lab 7: "Bearer <token>")
// - 401 -> clear the session and go to /login
// - 403 -> wrong role, 429 -> too many attempts
// - business errors { status, title } -> error.message = title
// - validation errors { title, errors:{Field:[msgs]} } -> error.fieldErrors
export async function apiFetch(path, options = {}) {
  const token = getToken();

  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new Error("Your session has expired. Please log in again.");
  }

  if (response.status === 403) {
    throw new Error("You are not allowed to do this action.");
  }

  if (response.status === 429) {
    throw new Error("Too many attempts. Please wait a minute and try again.");
  }

  const text = await response.text();

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let fieldErrors = null;
    try {
      const data = JSON.parse(text);
      message = data.title || data.message || message;
      if (data.errors) {
        fieldErrors = toFieldErrors(data.errors);
        message = Object.values(fieldErrors).join(" • ");
      }
    } catch (error) {
      if (text) message = text; // the API returned a plain string
    }
    const apiError = new Error(message);
    apiError.fieldErrors = fieldErrors;
    throw apiError;
  }

  // 204 No Content (or an empty body) -> nothing to parse
  return text ? JSON.parse(text) : null;
}
