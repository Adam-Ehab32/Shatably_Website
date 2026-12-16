import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./styles/login.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      setSubmitting(true);
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="sh-login sh-card">
      <div className="sh-login__header">
        <img src="/shatably-logo.png" alt="Shatably logo" className="sh-brand__logo" />
        <div>
          <h1>Sign In to Shatably</h1>
          <p>Sign in with your email and password to start your session.</p>
        </div>
      </div>

      <form className="sh-login__form" onSubmit={handleSubmit}>
        <label className="sh-login__field">
          <span>Email Address</span>
          <input
            type="email"
            className="sh-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="sh-login__field">
          <span>Password</span>
          <input
            type="password"
            className="sh-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {errorMsg && (
          <div style={{ fontSize: "13px", color: "#b91c1c", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="sh-login__footer">
        Need an account? <Link to="/register">Create account</Link>
      </div>
    </section>
  );
}
