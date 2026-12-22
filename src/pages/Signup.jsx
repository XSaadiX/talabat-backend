import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import AuthField from "../components/AuthField.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", repeatPassword: "" });
  const [errors, setErrors] = useState([]);
  const [badFields, setBadFields] = useState([]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setBadFields(badFields.filter((f) => f !== e.target.name));
    setErrors([]);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const msgs = [];
    const bad = [];
    if (form.fullName.trim() === "") { msgs.push("Name is required"); bad.push("fullName"); }
    if (form.email.trim() === "") { msgs.push("Email is required"); bad.push("email"); }
    if (form.password === "") { msgs.push("Password is required"); bad.push("password"); }
    else if (form.password.length < 8) { msgs.push("Password must have at least 8 characters"); bad.push("password"); }
    if (form.password !== form.repeatPassword) {
      msgs.push("Password does not match repeated password");
      bad.push("password", "repeatPassword");
    }
    if (msgs.length > 0) { setErrors(msgs); setBadFields(bad); return; }

    try {
      await signup(form.fullName, form.email, form.password);
      navigate("/");
    } catch (err) {
      setErrors([err.message]);
    }
  }

  return (
    <AuthLayout>
        <h1>Signup</h1>
        <p className="auth-error">{errors.join(". ")}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <AuthField icon="person" type="text" name="fullName" placeholder="Full name"
            value={form.fullName} onChange={handleChange} incorrect={badFields.includes("fullName")} />
          <AuthField icon="@" type="email" name="email" placeholder="Email"
            value={form.email} onChange={handleChange} incorrect={badFields.includes("email")} />
          <AuthField icon="lock" type="password" name="password" placeholder="Password"
            value={form.password} onChange={handleChange} incorrect={badFields.includes("password")} />
          <AuthField icon="lock" type="password" name="repeatPassword" placeholder="Repeat password"
            value={form.repeatPassword} onChange={handleChange} incorrect={badFields.includes("repeatPassword")} />
          <button type="submit">Signup</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
    </AuthLayout>
  );
}
