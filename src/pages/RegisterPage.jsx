import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";
import "./styles/register.css";

export const EGYPT_GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Sharqia",
  "Dakahlia",
  "Gharbia",
  "Monufia",
  "Beheira",
  "Kafr El Sheikh",
  "Damietta",
  "Port Said",
  "Ismailia",
  "Suez",
  "Faiyum",
  "Beni Suef",
  "Minya",
  "Asyut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Red Sea",
  "South Sinai",
  "North Sinai",
  "Matrouh",
  "New Valley",
];

const TRADES = [
  "PLUMBING",
  "ELECTRICAL",
  "PAINTING",
  "CARPENTRY",
  "TILING",
  "MARBLE_GRANITE",
  "PLASTERING",
  "GYPSUM_BOARD",
  "ALUMETAL",
  "HVAC",
  "FLOORING",
  "GLASS_MIRRORS",
  "IRONWORK",
  "INTERIOR_DESIGN",
  "LANDSCAPING",
  "SMART_HOME",
];

export default function RegisterPage() {
  const { signupClient, signupProvider } = useAuth();
  const navigate = useNavigate();

  const [accountKind, setAccountKind] = useState("client");
  const [providerType, setProviderType] = useState("worker");
  const [errorAlert, setErrorAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fname: "",
    lname: "",
    email: "",
    phone_num: "",
    password: "",
    city: "Cairo",
    area: "",
    street: "",
    preferred_lang: "ar",
    description: "",
    trades: ["ELECTRICAL"],
    hourly_rate: "150",
    availability: "",
    experience: "",
    name: "",
    rep_title: "",
    found_at: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleTrade = (trade) => {
    setForm((prev) => {
      const exists = prev.trades.includes(trade);
      if (exists && prev.trades.length === 1) return prev;
      return {
        ...prev,
        trades: exists ? prev.trades.filter((t) => t !== trade) : [...prev.trades, trade],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    const lang = form.preferred_lang || "ar";
    const isAr = lang === "ar";

    if (accountKind === "provider") {
      if (!form.description.trim()) {
        setErrorAlert({
          title: isAr ? "بيانات ناقصة" : "Missing Details",
          cause: isAr
            ? "لم تقم بكتابة نبذة أو وصف للخدمات التي تقدمها."
            : "You have not entered a description of your services.",
          solution: isAr
            ? "اكتب وصفاً مختصراً لخبراتك وأعمالك في خانة الوصف ثم أعد الإرسال."
            : "Write a short description of your services and experience, then submit again.",
        });
        return;
      }

      if (!form.trades.length) {
        setErrorAlert({
          title: isAr ? "اختر تخصصاً واحداً على الأقل" : "Select a Trade",
          cause: isAr
            ? "حساب مقدم الخدمة يتطلب اختيار تخصص واحد على الأقل."
            : "A provider account requires selecting at least one trade.",
          solution: isAr
            ? "اضغط على تخصص واحد أو أكثر من قائمة التخصصات بالأسفل ثم أعد المحاولة."
            : "Select one or more trades from the list below, then try again.",
        });
        return;
      }

      if (providerType === "contracting_company" && !form.name.trim()) {
        setErrorAlert({
          title: isAr ? "اسم الشركة مطلوب" : "Company Name Required",
          cause: isAr
            ? "لم يتم إدخال اسم شركة المقاولات أو التشطيبات."
            : "The contracting company name was not provided.",
          solution: isAr
            ? "أدخل الاسم الرسمي للشركة في خانة اسم الشركة ثم أعد المحاولة."
            : "Enter the company name in the Company Name field, then try again.",
        });
        return;
      }
    }

    const base = {
      fname: form.fname.trim(),
      lname: form.lname.trim(),
      email: form.email.trim(),
      phone_num: form.phone_num.trim(),
      password: form.password,
      city: form.city.trim(),
      ...(form.area.trim() ? { area: form.area.trim() } : {}),
      ...(form.street.trim() ? { street: form.street.trim() } : {}),
      ...(form.preferred_lang ? { preferred_lang: form.preferred_lang } : {}),
    };

    try {
      setSubmitting(true);
      if (accountKind === "client") {
        await signupClient(base);
      } else {
        const providerPayload = {
          ...base,
          description: form.description.trim(),
          trades: form.trades,
          ...(providerType === "worker"
            ? {
                provider_type: "worker",
                hourly_rate: Number(form.hourly_rate),
                ...(form.availability.trim() ? { availability: form.availability.trim() } : {}),
                ...(form.experience.trim() ? { experience: form.experience.trim() } : {}),
              }
            : {
                provider_type: "contracting_company",
                name: form.name.trim(),
                ...(form.rep_title.trim() ? { rep_title: form.rep_title.trim() } : {}),
                ...(form.found_at ? { found_at: form.found_at } : {}),
              }),
        };
        await signupProvider(providerPayload);
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="sh-register sh-card">
      <div className="sh-register__head">
        <img src="/shatably-logo.png" alt="Shatably logo" className="sh-brand__logo" />
        <div>
          <h1>Create Shatably Account</h1>
          <p>Register as a client or provider (independent worker or contracting company).</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <button
          type="button"
          className={`sh-btn ${accountKind === "client" ? "sh-btn--bronze" : ""}`}
          onClick={() => setAccountKind("client")}
        >
          Client Account
        </button>
        <button
          type="button"
          className={`sh-btn ${accountKind === "provider" ? "sh-btn--bronze" : ""}`}
          onClick={() => setAccountKind("provider")}
        >
          Provider Account
        </button>
      </div>

      <form className="sh-register__grid" onSubmit={handleSubmit}>
        <label className="sh-register__field">
          <span>First Name</span>
          <input className="sh-input" name="fname" maxLength={50} value={form.fname} onChange={handleChange} required />
        </label>

        <label className="sh-register__field">
          <span>Last Name</span>
          <input className="sh-input" name="lname" maxLength={50} value={form.lname} onChange={handleChange} required />
        </label>

        <label className="sh-register__field">
          <span>Email Address</span>
          <input type="email" className="sh-input" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label className="sh-register__field">
          <span>Phone Number</span>
          <input
            type="tel"
            className="sh-input tabular-nums"
            name="phone_num"
            pattern="^\+?[0-9]{8,15}$"
            placeholder="01012345678"
            value={form.phone_num}
            onChange={handleChange}
            required
          />
        </label>

        <label className="sh-register__field">
          <span>Password (min 8 chars)</span>
          <input
            type="password"
            className="sh-input"
            name="password"
            minLength={8}
            maxLength={128}
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>

        <label className="sh-register__field">
          <span>City</span>
          <input className="sh-input" name="city" maxLength={100} value={form.city} onChange={handleChange} required />
        </label>

        <label className="sh-register__field">
          <span>Area</span>
          <input className="sh-input" name="area" maxLength={100} value={form.area} onChange={handleChange} />
        </label>

        <label className="sh-register__field">
          <span>Street</span>
          <input className="sh-input" name="street" maxLength={200} value={form.street} onChange={handleChange} />
        </label>

        <label className="sh-register__field">
          <span>Preferred Language</span>
          <select className="sh-select" name="preferred_lang" value={form.preferred_lang} onChange={handleChange}>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </label>

        {accountKind === "provider" && (
          <>
            <label className="sh-register__field">
              <span>Provider Type</span>
              <select className="sh-select" value={providerType} onChange={(e) => setProviderType(e.target.value)}>
                <option value="worker">Independent Worker</option>
                <option value="contracting_company">Contracting Company</option>
              </select>
            </label>

            {providerType === "worker" ? (
              <>
                <label className="sh-register__field">
                  <span>Hourly Rate (EGP)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="99999999.99"
                    className="sh-input tabular-nums"
                    name="hourly_rate"
                    value={form.hourly_rate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="sh-register__field">
                  <span>Availability</span>
                  <input className="sh-input" name="availability" maxLength={200} placeholder="Weekdays 9am-5pm" value={form.availability} onChange={handleChange} />
                </label>

                <label className="sh-register__field">
                  <span>Experience</span>
                  <input className="sh-input" name="experience" maxLength={2000} placeholder="10 years in residential wiring" value={form.experience} onChange={handleChange} />
                </label>
              </>
            ) : (
              <>
                <label className="sh-register__field">
                  <span>Company Name</span>
                  <input className="sh-input" name="name" maxLength={150} value={form.name} onChange={handleChange} required />
                </label>

                <label className="sh-register__field">
                  <span>Representative Title</span>
                  <input className="sh-input" name="rep_title" maxLength={100} value={form.rep_title} onChange={handleChange} />
                </label>

                <label className="sh-register__field">
                  <span>Foundation Date</span>
                  <input type="date" className="sh-input" name="found_at" value={form.found_at} onChange={handleChange} />
                </label>
              </>
            )}

            <label className="sh-register__field" style={{ gridColumn: "1 / -1" }}>
              <span>Description</span>
              <textarea
                rows={3}
                maxLength={2000}
                className="sh-textarea"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
              />
            </label>

            <div className="sh-register__field" style={{ gridColumn: "1 / -1" }}>
              <span>Trades (select at least one)</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {TRADES.map((t) => {
                  const active = form.trades.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`sh-btn ${active ? "sh-btn--bronze" : ""}`}
                      style={{ minHeight: "34px", padding: "0 10px", fontSize: "12px" }}
                      onClick={() => toggleTrade(t)}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <FriendlyAlert
          error={errorAlert}
          onDismiss={() => setErrorAlert(null)}
          style={{ gridColumn: "1 / -1" }}
        />

        <div className="sh-register__actions">
          <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
            {submitting ? "Creating account..." : "Create Account"}
          </button>
          <span className="sh-register__note">
            Already registered? <Link to="/login">Sign in</Link>
          </span>
        </div>
      </form>
    </section>
  );
}
