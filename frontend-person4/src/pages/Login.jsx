import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import AuthField from "../components/AuthField.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState([]);       // list of messages
  const [badFields, setBadFields] = useState([]); // which inputs are red

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setBadFields(badFields.filter((f) => f !== e.target.name)); // clear red when typing
    setErrors([]);
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page

    // same checks you wrote in validation.js
    const msgs = [];
    const bad = [];
    if (form.email.trim() === "") { msgs.push("Email is required"); bad.push("email"); }
    if (form.password === "") { msgs.push("Password is required"); bad.push("password"); }
    if (msgs.length > 0) { setErrors(msgs); setBadFields(bad); return; }

    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setErrors([err.message]);
    }
  }

  return (
    <AuthLayout>
        <h1>Login</h1>
        <p className="auth-error">{errors.join(". ")}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <AuthField icon="@" type="email" name="email" placeholder="Email"
            value={form.email} onChange={handleChange} incorrect={badFields.includes("email")} />
          <AuthField icon="lock" type="password" name="password" placeholder="Password"
            value={form.password} onChange={handleChange} incorrect={badFields.includes("password")} />
          <button type="submit">Login</button>
        </form>
        <p>New here? <Link to="/signup">Create an account</Link></p>
        <p><Link to="/">Continue as guest</Link></p>
    </AuthLayout>
  );
}
