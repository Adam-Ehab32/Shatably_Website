import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Navbar({
  navItems,
  lang,
  onToggleLang,
  layoutMode,
  onToggleLayout,
  showLinks = true,
}) {
  const { user, logout } = useAuth();

  return (
    <header className="sh-navbar">
      <Link to="/" className="sh-brand">
        <img src="/shatably-logo.png" alt="Shatably logo" className="sh-brand__logo" />
        <span>{lang === "ar" ? "شطبلي | Shatably" : "Shatably"}</span>
      </Link>

      {showLinks && (
        <nav className="sh-nav-links" aria-label="Primary navigation">
          {navItems.slice(0, 6).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sh-nav-link ${isActive ? "is-active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <button type="button" className="sh-btn" onClick={onToggleLayout}>
          {layoutMode === "header-footer"
            ? lang === "ar"
              ? "وضع القائمة الجانبية"
              : "Sidebar Mode"
            : lang === "ar"
            ? "وضع الشريط العلوي"
            : "Header Mode"}
        </button>

        <button type="button" className="sh-btn" onClick={onToggleLang}>
          {lang === "en" ? "العربية" : "English"}
        </button>

        {user ? (
          <button type="button" className="sh-btn sh-btn--bronze" onClick={logout}>
            {lang === "ar" ? "خروج" : "Logout"}
          </button>
        ) : (
          <Link to="/login" className="sh-btn sh-btn--bronze">
            {lang === "ar" ? "دخول" : "Login"}
          </Link>
        )}
      </div>
    </header>
  );
}
