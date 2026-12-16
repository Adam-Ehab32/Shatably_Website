import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { notificationService } from "../../services/notificationService.js";
import { ROLES, isSuperAdmin, normalizeRole } from "../../constants/roles.js";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";
import Footer from "./Footer.jsx";

// Conditional Footer Rule:
// Footer appears ONLY on public/discovery/browsing pages, NEVER on Auth or Workspace screens.
const FOOTER_ENABLED_PATHS = new Set(["/", "/providers", "/help"]);

function isFooterEnabledRoute(pathname, user) {
  if (FOOTER_ENABLED_PATHS.has(pathname)) return true;
  if (pathname.startsWith("/providers/")) return true;
  // `/jobs` is a discovery view for guests; for logged-in workspace users it acts as Job Management / Feed
  if (pathname === "/jobs" && !user) return true;
  return false;
}

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const [lang, setLang] = useState(
    () => localStorage.getItem("shatably_lang") || "ar"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    localStorage.setItem("shatably_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    let active = true;
    notificationService
      .getUnreadCount()
      .then((res) => {
        if (!active) return;
        const count = res?.data?.unreadCount ?? res?.data?.count ?? 0;
        setUnreadCount(Number(count) || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, pathname]);

  const role = normalizeRole(user);

  const navItems = useMemo(() => {
    if (!user) return [];

    if (role === ROLES.ADMIN) {
      return [
        {
          to: "/admin",
          end: true,
          label: lang === "ar" ? "نظرة عامة" : "Admin Overview",
        },
        {
          to: "/admin/approvals",
          label: lang === "ar" ? "اعتماد الوثائق والمدفوعات" : "Approvals Queue",
        },
        {
          to: "/admin/reports",
          label: lang === "ar" ? "الشكاوى والتقارير" : "Moderation & Reports",
        },
        {
          to: "/jobs",
          label: lang === "ar" ? "إدارة المشاريع" : "All Job Posts",
        },
        {
          to: "/contracts",
          label: lang === "ar" ? "العقود النشطة" : "Contracts Monitor",
        },
        ...(isSuperAdmin(user)
          ? [
              {
                to: "/dashboard",
                label: lang === "ar" ? "إحصائيات المنصة" : "Platform KPIs",
              },
            ]
          : []),
        {
          to: "/settings",
          label: lang === "ar" ? "إعدادات الحساب" : "Account Settings",
        },
      ];
    }

    if (role === ROLES.PROVIDER) {
      return [
        {
          to: "/dashboard",
          label: lang === "ar" ? "لوحة التحكم" : "Dashboard",
        },
        {
          to: "/jobs",
          label: lang === "ar" ? "تصفح المشاريع" : "Browse Open Jobs",
        },
        {
          to: "/provider/invitations",
          label: lang === "ar" ? "الدعوات المباشرة" : "Direct Invitations",
        },
        {
          to: "/proposals",
          label: lang === "ar" ? "عروضي المقدمة" : "My Proposals",
        },
        {
          to: "/contracts",
          label: lang === "ar" ? "العقود والمراحل" : "Contracts & Milestones",
        },
        {
          to: "/provider/portfolio",
          label: lang === "ar" ? "معرض الأعمال والتوثيق" : "Portfolio & Verification",
        },
        {
          to: "/payments",
          label: lang === "ar" ? "المستحقات والمدفوعات" : "Payments Ledger",
        },
        {
          to: "/messages",
          label: lang === "ar" ? "المحادثات" : "Job Messages",
        },
        {
          to: "/activity",
          badge: unreadCount,
          label: lang === "ar" ? "الإشعارات والتقييمات" : "Activity & Reviews",
        },
        {
          to: "/settings",
          label: lang === "ar" ? "الإعدادات" : "Settings",
        },
      ];
    }

    // Default: Client Role
    return [
      {
        to: "/dashboard",
        label: lang === "ar" ? "لوحة التحكم" : "Dashboard",
      },
      {
        to: "/jobs",
        label: lang === "ar" ? "مشاريعي وطلب جديد" : "My Jobs & Post Job",
      },
      {
        to: "/providers",
        label: lang === "ar" ? "استكشاف ودعوة مقدمي الخدمات" : "Explore & Invite Providers",
      },
      {
        to: "/proposals",
        label: lang === "ar" ? "العروض المستلمة" : "Received Proposals",
      },
      {
        to: "/contracts",
        label: lang === "ar" ? "العقود ومتابعة المراحل" : "Contracts & Milestones",
      },
      {
        to: "/payments",
        label: lang === "ar" ? "المدفوعات وإثبات التحويل" : "Payments & Proofs",
      },
      {
        to: "/messages",
        label: lang === "ar" ? "المحادثات" : "Job Messages",
      },
      {
        to: "/activity",
        badge: unreadCount,
        label: lang === "ar" ? "الإشعارات والتقييمات" : "Activity & Reviews",
      },
      {
        to: "/settings",
        label: lang === "ar" ? "الإعدادات" : "Settings",
      },
    ];
  }, [user, role, lang, unreadCount]);

  const showFooter = isFooterEnabledRoute(pathname, user);
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const showSidebar = Boolean(user) && !isAuthPage && pathname !== "/";

  const activePageTitle = useMemo(() => {
    const match = navItems.find(
      (item) => pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`))
    );
    if (match) return match.label;
    if (pathname === "/milestones") return lang === "ar" ? "متابعة المراحل" : "Milestones";
    return lang === "ar" ? "شطبلي" : "Shatably";
  }, [navItems, pathname, lang]);

  // Mobile quick bottom navigation (top 4 core routes for workspace users)
  const mobileBottomItems = useMemo(() => navItems.slice(0, 4), [navItems]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F6F3] text-[#374151]">
      {showSidebar ? (
        <div className="flex flex-1 min-h-dvh">
          <Sidebar
            navItems={navItems}
            user={user}
            lang={lang}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onLogout={logout}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <Navbar
              user={user}
              lang={lang}
              onToggleLang={() => setLang((prev) => (prev === "ar" ? "en" : "ar"))}
              onLogout={logout}
              isPublicRoute={false}
              pageTitle={activePageTitle}
              unreadCount={unreadCount}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-10">
              {children}
            </main>

            {showFooter && <Footer lang={lang} />}
          </div>
        </div>
      ) : (
        <>
          <Navbar
            user={user}
            lang={lang}
            onToggleLang={() => setLang((prev) => (prev === "ar" ? "en" : "ar"))}
            onLogout={logout}
            isPublicRoute={!isAuthPage}
            pageTitle={activePageTitle}
            unreadCount={unreadCount}
          />

          <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
            {children}
          </main>

          {showFooter && <Footer lang={lang} />}
        </>
      )}

      {/* Responsive Mobile Bottom Bar (< 768px) for Authenticated Workspace */}
      {showSidebar && mobileBottomItems.length > 0 && (
        <nav
          aria-label="Mobile Quick Navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#E2E0DC] grid grid-cols-4"
        >
          {mobileBottomItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-1 text-[11px] font-semibold truncate border-t-2 transition-colors ${
                  isActive
                    ? "text-[#8C6D53] border-[#8C6D53] bg-[#F5F1ED]/50"
                    : "text-[#6B7280] border-transparent"
                }`
              }
            >
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}