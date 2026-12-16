import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";
import "./styles/login.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorAlert, setErrorAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    const lang = document.documentElement.lang || "ar";

    try {
      setSubmitting(true);
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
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

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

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
