import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorAlert, setErrorAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);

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
    <div className="min-h-[75vh] flex items-center justify-center py-6">
      <section className="sh-card w-full max-w-md !p-7 space-y-6">
        <div className="space-y-3 border-b border-[#E2E0DC] pb-5">
          <BrandLogo />
          <div>
            <h1 className="text-xl font-bold text-[#374151] m-0">
              {isAr ? "تسجيل الدخول إلى شطبلي" : "Sign In to Shatably"}
            </h1>
            <p className="text-xs text-[#6B7280] mt-1 mb-0">
              {isAr
                ? "أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى مساحة العمل."
                : "Enter your email address and password to access your workspace."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {isAr ? "البريد الإلكتروني" : "Email Address"}
            </span>
            <input
              type="email"
              className="sh-input"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {isAr ? "كلمة المرور" : "Password"}
            </span>
            <input
              type="password"
              className="sh-input"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

          <button
            type="submit"
            className="sh-btn sh-btn--bronze w-full"
            disabled={submitting}
          >
            {submitting
              ? isAr
                ? "جاري تسجيل الدخول..."
                : "Signing in..."
              : isAr
              ? "تسجيل الدخول"
              : "Sign In"}
          </button>
        </form>

        <div className="pt-3 border-t border-[#E2E0DC] flex items-center justify-between text-xs text-[#4B5563]">
          <span>{isAr ? "ليس لديك حساب؟" : "Need an account?"}</span>
          <Link to="/register" className="font-bold text-[#8C6D53] hover:underline">
            {isAr ? "إنشاء حساب جديد" : "Create Account"}
          </Link>
        </div>
      </section>
    </div>
  );
}