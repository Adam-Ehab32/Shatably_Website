import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES, PROVIDER_ROLES } from "../constants/roles";
import { ACCOUNT_STATUSES, PROVIDER_DOC_STATUSES } from "../constants/statuses";
import { TRADES } from "../constants/trades";
import "./styles/profileSettingsPage.css";

const DEFAULT_USER = {
  u_id: 101,
  role: ROLES.INDEPENDENT_WORKER,
  account_status: ACCOUNT_STATUSES.ACTIVE,
  fname: "Adam",
  lname: "Ehab",
  email: "adam.ehab@shatably.eg",
  phone_num: "+201001234567",
  city: "Cairo",
  area: "Zahraa El Maadi",
  street: "50th Street, Building 12",
  preferred_lang: "en",
  description:
    "Experienced finishing specialist focused on clean execution, clear milestones, and on-time delivery.",
  hourly_rate: 180,
  experience: 5,
  availability: "AVAILABLE",
  company_name: "",
  rep_title: "",
  team_name: "",
  trades: ["plumbing", "electricity"],
  doc_status: PROVIDER_DOC_STATUSES.VERIFIED,
  doc_note: "National ID and trade credentials verified.",
  doc_file_name: "national_id_verified.pdf",
};

function buildInitialForm(user) {
  return {
    fname: user?.fname ?? "",
    lname: user?.lname ?? "",
    email: user?.email ?? "",
    phone_num: user?.phone_num ?? "",
    city: user?.city ?? "",
    area: user?.area ?? "",
    street: user?.street ?? "",
    preferred_lang: user?.preferred_lang ?? "en",
    description: user?.description ?? "",
    hourly_rate: user?.hourly_rate ?? "",
    experience: user?.experience ?? "",
    availability: user?.availability ?? "AVAILABLE",
    company_name: user?.company_name ?? "",
    rep_title: user?.rep_title ?? "",
    team_name: user?.team_name ?? "",
    trades: Array.isArray(user?.trades) ? user.trades : [],
    doc_file_name: user?.doc_file_name ?? "",
    showStatus: true,
    searchableProfile: true,
    shareAnalytics: false,
  };
}

export default function SettingsPage({ currentUser, onSaveProfile }) {
  const auth = useAuth();
  const user = currentUser || auth?.user || DEFAULT_USER;

  const providerRoleList = PROVIDER_ROLES || [
    ROLES.INDEPENDENT_WORKER,
    ROLES.CONTRACTING_COMPANY,
  ];
  const isProvider = providerRoleList.includes(user.role);
  const isCraftsman =
    user.role === ROLES.INDEPENDENT_WORKER || user.role === ROLES.CRAFTSMAN;
  const isCompany = user.role === ROLES.CONTRACTING_COMPANY;
  const isTeam = user.role === ROLES.TEAM;

  const [form, setForm] = useState(() => buildInitialForm(user));
  const [activeSection, setActiveSection] = useState("csp01-profile");
  const [isDirty, setIsDirty] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [statusMessage, setStatusMessage] = useState("You have unsaved changes");
  const [saving, setSaving] = useState(false);

  const rootRef = useRef(null);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm(buildInitialForm(user));
    setIsDirty(false);
    setIsSaved(false);
    setStatusMessage("You have unsaved changes");
  }, [user]);

  useEffect(() => {
    const sections = rootRef.current?.querySelectorAll("[data-section]");
    if (!sections?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [isProvider]);

  const markDirty = () => {
    setIsSaved(false);
    setStatusMessage("You have unsaved changes");
    setIsDirty(true);
  };

  const handleNavClick = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: reduce ? "auto" : "smooth",
    });
    setActiveSection(id);
  };

  const handleFieldChange = (e) => {
    const { name, type, value, checked } = e.target;
    markDirty();
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleToggleTrade = (tradeId) => {
    markDirty();
    setForm((prev) => {
      const exists = prev.trades.includes(tradeId);
      return {
        ...prev,
        trades: exists
          ? prev.trades.filter((id) => id !== tradeId)
          : [...prev.trades, tradeId],
      };
    });
  };

  const handleDocFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    markDirty();
    setForm((prev) => ({ ...prev, doc_file_name: file.name }));
  };

  const handleReset = () => {
    setForm(buildInitialForm(user));
    setIsDirty(false);
    setIsSaved(false);
    setStatusMessage("You have unsaved changes");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formRef.current && !formRef.current.reportValidity()) return;

    if (!form.fname.trim() || !form.lname.trim() || !form.phone_num.trim()) {
      setIsDirty(true);
      setIsSaved(false);
      setStatusMessage("First name, last name, and phone number are required.");
      return;
    }

    if (isProvider && form.trades.length === 0) {
      setIsDirty(true);
      setIsSaved(false);
      setStatusMessage("Select at least one trade specialization.");
      return;
    }

    const payload = {
      u_id: user.u_id,
      role: user.role,
      fname: form.fname.trim(),
      lname: form.lname.trim(),
      email: form.email.trim(),
      phone_num: form.phone_num.trim(),
      city: form.city.trim(),
      area: form.area.trim(),
      street: form.street.trim(),
      preferred_lang: form.preferred_lang,
      ...(isProvider
        ? {
            description: form.description.trim(),
            trades: form.trades,
            doc_file_name: form.doc_file_name,
            ...(isCraftsman
              ? {
                  hourly_rate: Number(form.hourly_rate) || 0,
                  experience: Number(form.experience) || 0,
                  availability: form.availability,
                }
              : {}),
            ...(isCompany
              ? {
                  company_name: form.company_name.trim(),
                  rep_title: form.rep_title.trim(),
                }
              : {}),
            ...(isTeam ? { team_name: form.team_name.trim() } : {}),
          }
        : {}),
    };

    try {
      setSaving(true);
      if (onSaveProfile) {
        await onSaveProfile(payload);
      } else {
        if (typeof auth?.updateUser === "function") {
          auth.updateUser(payload);
        }
        localStorage.setItem(
          `shatably_profile_${user.u_id}`,
          JSON.stringify({ ...user, ...payload, updatedAt: new Date().toISOString() })
        );
      }

      setStatusMessage("All changes saved");
      setIsSaved(true);
      setTimeout(() => {
        setIsDirty(false);
        setIsSaved(false);
        setTimeout(() => setStatusMessage("You have unsaved changes"), 400);
      }, 1400);
    } catch (err) {
      setIsSaved(false);
      setIsDirty(true);
      setStatusMessage(err?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const initials =
    `${form.fname?.[0] || ""}${form.lname?.[0] || ""}`.toUpperCase() || "SH";

  return (
    <section
      ref={rootRef}
      className={`csp-01 ${isDirty ? "is-dirty" : ""} ${isSaved ? "is-saved" : ""}`}
    >
      <div className="csp-01__shell">
        <aside className="csp-01__aside">
          <p className="csp-01__label">Settings</p>
          <nav className="csp-01__nav" data-nav aria-label="Account sections">
            <a
              href="#csp01-profile"
              aria-current={activeSection === "csp01-profile" ? "true" : undefined}
              onClick={(e) => handleNavClick(e, "csp01-profile")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
              Profile
            </a>
            <a
              href="#csp01-login"
              aria-current={activeSection === "csp01-login" ? "true" : undefined}
              onClick={(e) => handleNavClick(e, "csp01-login")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              Contact &amp; login
            </a>
            <a
              href="#csp01-prefs"
              aria-current={activeSection === "csp01-prefs" ? "true" : undefined}
              onClick={(e) => handleNavClick(e, "csp01-prefs")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
              </svg>
              Location &amp; prefs
            </a>
            <a
              href="#csp01-privacy"
              aria-current={activeSection === "csp01-privacy" ? "true" : undefined}
              onClick={(e) => handleNavClick(e, "csp01-privacy")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
              </svg>
              {isProvider ? "Trades & privacy" : "Privacy"}
            </a>
          </nav>
        </aside>

        <form
          ref={formRef}
          className="csp-01__main"
          data-form
          onSubmit={handleSubmit}
          onReset={handleReset}
          noValidate
        >
          <header className="csp-01__head">
            <div>
              <p className="csp-01__eyebrow">
                {isProvider ? "Provider Account Settings" : "Client Account Settings"}
              </p>
              <h1>Profile &amp; Preferences</h1>
              <p>
                {isProvider
                  ? "Manage your profile, service location, trade specializations, and verification status."
                  : "Manage your personal details, contact info, and default project location."}
              </p>
            </div>
            <div className="csp-01__badges">
              <span className="csp-01__badge csp-01__badge--role">
                {(user.role || "USER").replaceAll("_", " ")}
              </span>
              <span className="csp-01__badge csp-01__badge--status">
                {user.account_status || "ACTIVE"}
              </span>
            </div>
          </header>

          <section className="csp-01__sec" id="csp01-profile" data-section>
            <div className="csp-01__sechd">
              <div>
                <h2>Profile</h2>
                <p>Shown on your account, proposals, and project records.</p>
              </div>
            </div>

            <div className="csp-01__fields">
              <div className="csp-01__avatarrow">
                <span className="csp-01__avatar" aria-hidden="true">
                  {initials}
                </span>
                <div className="csp-01__stack">
                  <button
                    type="button"
                    className="csp-01__btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {form.doc_file_name || "Upload document"}
                  </button>
                  <small className="csp-01__hint">
                    PNG, JPG, or PDF for profile &amp; verification records
                  </small>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleDocFileChange}
                    hidden
                  />
                </div>
              </div>

              <label className="csp-01__field">
                <span>First name</span>
                <input
                  name="fname"
                  value={form.fname}
                  onChange={handleFieldChange}
                  autoComplete="given-name"
                  required
                />
              </label>

              <label className="csp-01__field">
                <span>Last name</span>
                <input
                  name="lname"
                  value={form.lname}
                  onChange={handleFieldChange}
                  autoComplete="family-name"
                  required
                />
              </label>

              {isCompany && (
                <>
                  <label className="csp-01__field">
                    <span>Company name</span>
                    <input
                      name="company_name"
                      value={form.company_name}
                      onChange={handleFieldChange}
                    />
                  </label>
                  <label className="csp-01__field">
                    <span>Representative title</span>
                    <input
                      name="rep_title"
                      value={form.rep_title}
                      onChange={handleFieldChange}
                    />
                  </label>
                </>
              )}

              {isTeam && (
                <label className="csp-01__field csp-01__field--full">
                  <span>Team name</span>
                  <input
                    name="team_name"
                    value={form.team_name}
                    onChange={handleFieldChange}
                  />
                </label>
              )}

              {isProvider && (
                <label className="csp-01__field csp-01__field--full">
                  <span>Bio &amp; work summary</span>
                  <textarea
                    name="description"
                    rows={3}
                    maxLength={300}
                    value={form.description}
                    onChange={handleFieldChange}
                  />
                  <small className="csp-01__hint">Up to 300 characters.</small>
                </label>
              )}
            </div>
          </section>

          <section className="csp-01__sec" id="csp01-login" data-section>
            <div className="csp-01__sechd">
              <div>
                <h2>Contact &amp; login</h2>
                <p>Used for account access, notifications, and project updates.</p>
              </div>
            </div>

            <div className="csp-01__fields">
              <label className="csp-01__field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFieldChange}
                  autoComplete="email"
                />
              </label>

              <label className="csp-01__field">
                <span>Phone number</span>
                <input
                  type="tel"
                  name="phone_num"
                  value={form.phone_num}
                  onChange={handleFieldChange}
                  autoComplete="tel"
                  required
                />
              </label>
            </div>
          </section>

          <section className="csp-01__sec" id="csp01-prefs" data-section>
            <div className="csp-01__sechd">
              <div>
                <h2>{isProvider ? "Service base & preferences" : "Location & preferences"}</h2>
                <p>
                  {isProvider
                    ? "Helps match nearby jobs and set your work rates."
                    : "Used as your default project site and language preference."}
                </p>
              </div>
            </div>

            <div className="csp-01__fields csp-01__fields--3">
              <label className="csp-01__field">
                <span>City</span>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleFieldChange}
                />
              </label>

              <label className="csp-01__field">
                <span>Area / district</span>
                <input
                  name="area"
                  value={form.area}
                  onChange={handleFieldChange}
                />
              </label>

              <label className="csp-01__field">
                <span>Street &amp; building</span>
                <input
                  name="street"
                  value={form.street}
                  onChange={handleFieldChange}
                />
              </label>

              <label className="csp-01__field">
                <span>Preferred language</span>
                <select
                  name="preferred_lang"
                  value={form.preferred_lang}
                  onChange={handleFieldChange}
                >
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </select>
              </label>

              {isCraftsman && (
                <>
                  <label className="csp-01__field">
                    <span>Hourly rate (EGP)</span>
                    <input
                      type="number"
                      min="0"
                      name="hourly_rate"
                      value={form.hourly_rate}
                      onChange={handleFieldChange}
                    />
                  </label>

                  <label className="csp-01__field">
                    <span>Experience (years)</span>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      name="experience"
                      value={form.experience}
                      onChange={handleFieldChange}
                    />
                  </label>
                </>
              )}
            </div>
          </section>

          <section className="csp-01__sec" id="csp01-privacy" data-section>
            <div className="csp-01__sechd">
              <div>
                <h2>{isProvider ? "Trades & privacy" : "Privacy"}</h2>
                <p>
                  {isProvider
                    ? "Choose your trades, availability, and visibility preferences."
                    : "Control your account visibility and activity preferences."}
                </p>
              </div>
              {isProvider && (
                <span className="csp-01__docbadge">
                  {user.doc_status || PROVIDER_DOC_STATUSES.PENDING}
                </span>
              )}
            </div>

            <div className="csp-01__fields">
              {isProvider && (
                <div className="csp-01__field csp-01__field--full">
                  <span>Specializations / trades</span>
                  <div className="csp-01__trades" role="group" aria-label="Trades">
                    {(TRADES || []).map((trade) => {
                      const active = form.trades.includes(trade.id);
                      return (
                        <button
                          key={trade.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleTrade(trade.id)}
                          className={`csp-01__chip ${active ? "csp-01__chip--active" : ""}`}
                        >
                          <span>{trade.nameEn}</span>
                          {trade.nameAr && (
                            <span className="csp-01__chip-ar" lang="ar" dir="rtl">
                              {trade.nameAr}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="csp-01__row">
                <div>
                  <strong>Show active status</strong>
                  <small className="csp-01__hint">
                    Let clients and teammates see when you are active.
                  </small>
                </div>
                <input
                  className="csp-01__switch"
                  type="checkbox"
                  role="switch"
                  name="showStatus"
                  checked={form.showStatus}
                  onChange={handleFieldChange}
                  aria-label="Show active status"
                />
              </div>

              <div className="csp-01__row">
                <div>
                  <strong>Searchable profile</strong>
                  <small className="csp-01__hint">
                    Allow your profile to appear in platform search results.
                  </small>
                </div>
                <input
                  className="csp-01__switch"
                  type="checkbox"
                  role="switch"
                  name="searchableProfile"
                  checked={form.searchableProfile}
                  onChange={handleFieldChange}
                  aria-label="Searchable profile"
                />
              </div>

              <div className="csp-01__row">
                <div>
                  <strong>Share usage analytics</strong>
                  <small className="csp-01__hint">
                    Help improve Shatably workflows with anonymous usage data.
                  </small>
                </div>
                <input
                  className="csp-01__switch"
                  type="checkbox"
                  role="switch"
                  name="shareAnalytics"
                  checked={form.shareAnalytics}
                  onChange={handleFieldChange}
                  aria-label="Share usage analytics"
                />
              </div>
            </div>
          </section>

          <div className="csp-01__bar" role="status" aria-live="polite">
            <span data-msg>{statusMessage}</span>
            <button
              type="reset"
              className="csp-01__btn csp-01__btn--ghost"
              disabled={saving}
            >
              Discard
            </button>
            <button
              type="submit"
              className="csp-01__btn csp-01__btn--primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}