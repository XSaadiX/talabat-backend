import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../components/AuthField";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState([]); // messages
  const [badFields, setBadFields] = useState([]); // inputs shown in red
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setBadFields(badFields.filter((f) => f !== e.target.name));
    setErrors([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const messages = [];
    const bad = [];
    if (form.email.trim() === "") { messages.push("Email is required."); bad.push("email"); }
    if (form.password === "") { messages.push("Password is required."); bad.push("password"); }
    if (messages.length > 0) { setErrors(messages); setBadFields(bad); return; }

    setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password);
      // Go back to the page that asked for the login, unless it belongs to another role
      const isCustomer = user.role === "Customer";
      const from = location.state?.from?.pathname || "";
      const otherRole = isCustomer ? /^\/admin/ : /^\/(cart|checkout|my-orders)/;
      navigate(from && !otherRole.test(from) ? from : isCustomer ? "/" : "/admin", { replace: true });
    } catch (err) {
      setErrors([err.message]);
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Login</h1>
      <p className="auth-error" role="alert">{errors.join(" ")}</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField icon="@" type="email" name="email" placeholder="Email" autoComplete="email"
          value={form.email} onChange={handleChange} incorrect={badFields.includes("email")} />
        <AuthField icon="lock" type="password" name="password" placeholder="Password" autoComplete="current-password"
          value={form.password} onChange={handleChange} incorrect={badFields.includes("password")} />
        <button type="submit" disabled={busy}>{busy ? "Logging in" : "Login"}</button>
      </form>
      <p>New here? <Link to="/register" state={location.state}>Create an account</Link></p>
      <p><Link to="/">Continue as guest</Link></p>
    </AuthLayout>
  );
}
