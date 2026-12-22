// Shared frame for Login + Signup: white form on the left,
// orange brand panel (with the full "talabat" word) on the right.
export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-wrapper">{children}</div>
      <div className="auth-hero">
        <div className="auth-logo">talabat</div>
        <p className="auth-tagline">Your favorite food, delivered fast 🛵</p>
      </div>
    </div>
  );
}
