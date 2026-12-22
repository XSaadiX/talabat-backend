import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../components/AuthField";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", repeatPassword: "" });
  const [errors, setErrors] = useState([]);
  const [badFields, setBadFields] = useState([]);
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
    if (form.fullName.trim() === "") { messages.push("Name is required."); bad.push("fullName"); }
    if (form.email.trim() === "") { messages.push("Email is required."); bad.push("email"); }
    if (form.password.length < 8) { messages.push("Password must be at least 8 characters."); bad.push("password"); }
    if (form.password !== form.repeatPassword) { messages.push("Passwords do not match."); bad.push("repeatPassword"); }
    if (messages.length > 0) { setErrors(messages); setBadFields(bad); return; }

    setBusy(true);
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      const from = location.state?.from?.pathname || "/";
      navigate(from.startsWith("/admin") ? "/" : from, { replace: true });
    } catch (err) {
      setErrors([err.message]);
      setBadFields(Object.keys(err.fieldErrors || {}));
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Sign up</h1>
      <p className="auth-error" role="alert">{errors.join(" ")}</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField icon="person" type="text" name="fullName" placeholder="Full name" autoComplete="name"
          value={form.fullName} onChange={handleChange} incorrect={badFields.includes("fullName")} />
        <AuthField icon="@" type="email" name="email" placeholder="Email" autoComplete="email"
          value={form.email} onChange={handleChange} incorrect={badFields.includes("email")} />
        <AuthField icon="lock" type="password" name="password" placeholder="Password" autoComplete="new-password"
          value={form.password} onChange={handleChange} incorrect={badFields.includes("password")} />
        <AuthField icon="lock" type="password" name="repeatPassword" placeholder="Repeat password" autoComplete="new-password"
          value={form.repeatPassword} onChange={handleChange} incorrect={badFields.includes("repeatPassword")} />
        <button type="submit" disabled={busy}>{busy ? "Creating account" : "Sign up"}</button>
      </form>
      <p>Already have an account? <Link to="/login" state={location.state}>Login</Link></p>
    </AuthLayout>
  );
}
