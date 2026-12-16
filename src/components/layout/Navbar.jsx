import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Navbar({
  navItems,
  lang,
  onToggleLang,
  sidebarOpen,
  onToggleSidebar,
  showLinks = true,
}) {
  const { user, loading, logout } = useAuth();
  const isAr = lang === "ar";

  return (
    <header className="sh-navbar">
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* زرار الـ 3 شرط لفتح/قفل السايد بار */}
        <button
          type="button"
          className="sh-btn"
          onClick={onToggleSidebar}
          aria-label={isAr ? "فتح القائمة الجانبية" : "Toggle sidebar"}
          aria-expanded={sidebarOpen}
          style={{ padding: "0 10px", minWidth: "40px" }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <Link to="/" className="sh-brand">
          <img src="/shatably-logo.png" alt="Shatably logo" className="sh-brand__logo" />
          <span>{isAr ? "شطبلي" : "Shatably"}</span>
        </Link>
      </div>

      {showLinks && (
        <nav className="sh-nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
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
        <button type="button" className="sh-btn" onClick={onToggleLang}>
          {lang === "en" ? "العربية" : "English"}
        </button>

        {!loading &&
          (user ? (
            <>
              <Link to="/dashboard" className="sh-tag sh-tag--bronze" style={{ textDecoration: "none" }}>
                {user.fname || user.email}
              </Link>
              <button type="button" className="sh-btn sh-btn--bronze" onClick={logout}>
                {isAr ? "خروج" : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="sh-btn">
                {isAr ? "دخول" : "Login"}
              </Link>
              <Link to="/register" className="sh-btn sh-btn--bronze">
                {isAr ? "حساب جديد" : "Register"}
              </Link>
            </>
          ))}
      </div>
    </header>
  );
}