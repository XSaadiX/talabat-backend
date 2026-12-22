import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getErrorMessages } from "../utils/format";

// Minimal login so you can test your pages. Replace with your teammate's page when ready.
export default function LoginPage() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const data = await login(form.email, form.password);
      saveSession(data);
      navigate(location.state?.from?.pathname || "/cart", { replace: true });
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h1 className="h4 mb-3">Log in</h1>
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="form-control" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">Password</label>
          <input id="password" type="password" required className="form-control" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {errors.map((m) => <div key={m} className="alert alert-danger py-2 small">{m}</div>)}
        <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="small mt-3 text-center">No account? <Link to="/register">Create one</Link></p>
    </div>
  );
}
