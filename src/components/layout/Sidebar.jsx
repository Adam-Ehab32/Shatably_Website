import { NavLink } from "react-router-dom";
import BrandLogo from "../ui/BrandLogo.jsx";
import { getRoleDisplayLabel } from "../../constants/roles.js";

export default function Sidebar({
  navItems,
  user,
  lang = "ar",
  mobileOpen = false,
  onCloseMobile,
  onLogout,
}) {
  const fullName = user
    ? [user.fname, user.lname].filter(Boolean).join(" ")
    : lang === "ar"
    ? "مستخدم شطبلي"
    : "Shatably User";

  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#374151] text-white select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <NavLink to="/" onClick={onCloseMobile} className="focus:outline-none">
          <BrandLogo inverted />
        </NavLink>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={lang === "ar" ? "إغلاق القائمة" : "Close navigation"}
            className="md:hidden p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10"
          >
            ✕
          </button>
        )}
      </div>

      {/* Role-Aware Navigation */}
      <nav
        aria-label="Workspace Sidebar"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `group flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors border-s-[3px] ${
                isActive
                  ? "bg-white/10 text-white border-[#8C6D53] font-semibold"
                  : "text-gray-300 border-transparent hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <span>{item.label}</span>
            {typeof item.badge === "number" && item.badge > 0 && (
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#8C6D53] text-white tabular-nums">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile Summary Footer */}
      {user && (
        <div className="p-4 border-t border-white/10 bg-[#1F2937]/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#8C6D53] text-white font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
              {initials || "SH"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate m-0">{fullName}</p>
              <p className="text-xs text-gray-300 truncate m-0">
                {getRoleDisplayLabel(user, lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 w-full py-2 px-3 rounded-lg text-xs font-semibold text-gray-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            {lang === "ar" ? "تسجيل الخروج" : "Sign Out"}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 border-e border-[#E2E0DC]">
        <div className="sticky top-0 h-dvh">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay (< 768px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#374151]/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}