// MOCK authentication. It saves users in the browser (localStorage).
// Later, replace the body of each function with a real fetch() call to the
// ASP.NET API, e.g.  fetch("/api/auth/login", { method: "POST", ... })
// and keep the same inputs/outputs so nothing else has to change.

const USERS_KEY = "talabat_users";

function readUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

export async function signup({ fullName, email, password }) {
  const users = readUsers();
  if (users.some((u) => u.email === email.toLowerCase())) {
    throw new Error("This email is already registered");
  }
  // Role is "Customer" by default (as the project details say)
  const user = { fullName, email: email.toLowerCase(), password, role: "Customer" };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  return { fullName: user.fullName, email: user.email, role: user.role };
}

export async function login({ email, password }) {
  const user = readUsers().find(
    (u) => u.email === email.toLowerCase() && u.password === password
  );
  if (!user) throw new Error("Wrong email or password");
  return { fullName: user.fullName, email: user.email, role: user.role };
}
