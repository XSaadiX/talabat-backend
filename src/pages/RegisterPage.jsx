import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getErrorMessages } from "../utils/format";

export default function RegisterPage() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", phoneNumber: "" });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const data = await register(form);
      saveSession(data);
      navigate("/cart", { replace: true });
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h1 className="h4 mb-3">Create an account</h1>
      <form onSubmit={submit}>
        {[
          ["fullName", "Full name", "text"],
          ["email", "Email", "email"],
          ["phoneNumber", "Phone number", "tel"],
          ["password", "Password", "password"],
        ].map(([key, label, type]) => (
          <div className="mb-3" key={key}>
            <label className="form-label" htmlFor={key}>{label}</label>
            <input id={key} type={type} className="form-control" value={form[key]} onChange={set(key)} required={key !== "phoneNumber"} />
          </div>
        ))}
        {errors.map((m) => <div key={m} className="alert alert-danger py-2 small">{m}</div>)}
        <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
      </form>
      <p className="small mt-3 text-center">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}
