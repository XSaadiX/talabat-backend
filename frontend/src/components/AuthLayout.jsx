// Shared frame for login and sign up: form on the left, brand panel on the right
export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-wrapper">{children}</div>
      <div className="auth-hero">
        <div className="auth-logo">talabat</div>
        <p className="auth-tagline">Your favourite food, delivered fast</p>
      </div>
    </div>
  );
}
