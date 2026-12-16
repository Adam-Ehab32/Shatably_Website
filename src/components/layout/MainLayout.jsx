import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";
import Footer from "./Footer.jsx";

export default function MainLayout({ children }) {
  const { user } = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  const { pathname } = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 900) {
      setSidebarOpen(false);
    }
  }, [pathname]);

  const roleUpper = String(user?.role || "").toUpperCase();
  const isAdmin = roleUpper === "ADMIN" || roleUpper === "SUPER_ADMIN";

  const navItems = [
    { to: "/dashboard", label: lang === "ar" ? "لوحة التحكم" : "Dashboard" },
    { to: "/jobs", label: lang === "ar" ? "المشاريع" : "Jobs" },
    { to: "/providers", label: lang === "ar" ? "الفنيون والشركات" : "Providers" },
    { to: "/proposals", label: lang === "ar" ? "العروض والدعوات" : "Proposals" },
    { to: "/contracts", label: lang === "ar" ? "العقود" : "Contracts" },
    { to: "/milestones", label: lang === "ar" ? "المراحل" : "Milestones" },
    { to: "/payments", label: lang === "ar" ? "المدفوعات" : "Payments" },
    { to: "/messages", label: lang === "ar" ? "الرسائل" : "Messages" },
    { to: "/activity", label: lang === "ar" ? "الإشعارات والتقييمات" : "Activity" },
    { to: "/settings", label: lang === "ar" ? "الإعدادات" : "Settings" },
    ...(isAdmin
      ? [{ to: "/admin", label: lang === "ar" ? "الإدارة" : "Admin" }]
      : []),
  ];

  return (
    <div className="sh-shell">
      <Navbar
        navItems={navItems}
        lang={lang}
        onToggleLang={toggleLanguage}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        showLinks={!sidebarOpen}
      />

      {sidebarOpen ? (
        <div className="sh-body-with-sidebar">
          <Sidebar navItems={navItems} />
          <main className="sh-main">{children}</main>
        </div>
      ) : (
        <main className="sh-main">{children}</main>
      )}

      <Footer lang={lang} />
    </div>
  );
}