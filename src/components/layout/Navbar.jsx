import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import BrandLogo from "../ui/BrandLogo.jsx";

export default function Navbar({
  user,
  lang = "ar",
  onToggleLang,
  onLogout,
  isPublicRoute = false,
  pageTitle = "",
  unreadCount = 0,
  onOpenMobileMenu,
}) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    navigate(`/jobs?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E0DC] px-4 md:px-6 flex items-center justify-between gap-3">
      {/* Start: Mobile Drawer Toggle / Brand Logo / Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {!isPublicRoute && user && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={lang === "ar" ? "فتح القائمة" : "Open menu"}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E0DC] text-[#374151] hover:bg-[#F7F6F3]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
        )}

        {(isPublicRoute || !user) ? (
          <Link to="/" className="focus:outline-none">
            <BrandLogo />
          </Link>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-[#6B7280] hidden sm:inline">
              {lang === "ar" ? "مساحة العمل" : "Workspace"}
            </span>
            <span className="text-[#E2E0DC] hidden sm:inline">/</span>
            <h1 className="text-sm sm:text-base font-bold text-[#374151] truncate m-0">
              {pageTitle}
            </h1>
          </div>
        )}
      </div>

      {/* Center: Discovery Links (Public) or Global Search (Workspace) */}
      {isPublicRoute ? (
        <nav
          aria-label="Discovery Navigation"
          className="hidden md:flex items-center gap-1"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "text-[#374151] bg-[#F7F6F3] border-b-2 border-[#8C6D53] font-semibold"
                  : "text-[#4B5563] hover:text-[#374151] hover:bg-[#F7F6F3]"
              }`
            }
          >
            {lang === "ar" ? "الرئيسية" : "Home"}
          </NavLink>
          <NavLink
            to="/jobs"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "text-[#374151] bg-[#F7F6F3] border-b-2 border-[#8C6D53] font-semibold"
                  : "text-[#4B5563] hover:text-[#374151] hover:bg-[#F7F6F3]"
              }`
            }
          >
            {lang === "ar" ? "المشاريع المتاحة" : "Open Jobs"}
          </NavLink>
          <NavLink
            to="/providers"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "text-[#374151] bg-[#F7F6F3] border-b-2 border-[#8C6D53] font-semibold"
                  : "text-[#4B5563] hover:text-[#374151] hover:bg-[#F7F6F3]"
              }`
            }
          >
            {lang === "ar" ? "دليل الفنيين والشركات" : "Providers & Companies"}
          </NavLink>
        </nav>
      ) : (
        user && (
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex items-center flex-1 max-w-xs mx-4"
          >
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                lang === "ar" ? "ابحث في المشاريع والتخصصات..." : "Search jobs & trades..."
              }
              className="w-full h-9 px-3 rounded-lg border border-[#E2E0DC] bg-[#F7F6F3] text-xs text-[#374151] placeholder-[#6B7280] focus:bg-white focus:border-[#8C6D53] focus:outline-none"
            />
          </form>
        )
      )}

      {/* End: Utility Controls (Language Switcher, Notifications Bell, Account Pill) */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Instant AR | EN Switcher */}
        <button
          type="button"
          onClick={onToggleLang}
          aria-label="Switch language"
          className="h-9 px-3 rounded-lg border border-[#E2E0DC] bg-[#F7F6F3] hover:border-[#8C6D53] text-xs font-bold text-[#374151] transition-colors cursor-pointer"
        >
          {lang === "ar" ? "EN | عربي" : "AR | EN"}
        </button>

        {user ? (
          <>
            {/* Notifications Bell */}
            <Link
              to="/activity"
              aria-label={lang === "ar" ? "الإشعارات" : "Notifications"}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E0DC] bg-white hover:border-[#8C6D53] text-[#374151] transition-colors"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8C6D53] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Payments / Ledger Pill */}
            <Link
              to="/payments"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#8C6D53]/30 bg-[#F5F1ED] text-[#8C6D53] text-xs font-semibold hover:bg-[#8C6D53] hover:text-white transition-colors"
            >
              <span>{lang === "ar" ? "المدفوعات" : "Payments"}</span>
            </Link>

            {isPublicRoute && (
              <Link to="/dashboard" className="sh-btn sh-btn--primary !min-h-9 !px-3 !text-xs">
                {lang === "ar" ? "لوحة التحكم" : "Dashboard"}
              </Link>
            )}
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="sh-btn !min-h-9 !px-3 !text-xs">
              {lang === "ar" ? "دخول" : "Login"}
            </Link>
            <Link to="/register" className="sh-btn sh-btn--bronze !min-h-9 !px-3 !text-xs">
              {lang === "ar" ? "حساب جديد" : "Register"}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}