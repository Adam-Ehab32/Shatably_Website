import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";
import Footer from "./Footer.jsx";

export default function MainLayout({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const [layoutMode, setLayoutMode] = useState(
    () => localStorage.getItem("shatably_layout_mode") || "header-footer"
  );
  const [lang, setLang] = useState(
    () => localStorage.getItem("shatably_lang") || "en"
  );

  useEffect(() => {
    localStorage.setItem("shatably_layout_mode", layoutMode);
  }, [layoutMode]);

  useEffect(() => {
    localStorage.setItem("shatably_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const navItems = [
    { to: "/dashboard", label: lang === "ar" ? "لوحة التحكم" : "Dashboard" },
    { to: "/jobs", label: lang === "ar" ? "المشاريع" : "Jobs" },
    { to: "/providers", label: lang === "ar" ? "مقدمو الخدمات" : "Providers" },
    { to: "/contracts", label: lang === "ar" ? "العقود" : "Contracts" },
    { to: "/milestones", label: lang === "ar" ? "المراحل" : "Milestones" },
    { to: "/payments", label: lang === "ar" ? "المحفظة" : "Wallet" },
    { to: "/messages", label: lang === "ar" ? "الرسائل" : "Messages" },
    { to: "/settings", label: lang === "ar" ? "الإعدادات" : "Settings" },
    ...(user?.role === "ADMIN"
      ? [{ to: "/admin/approvals", label: lang === "ar" ? "الإدارة" : "Admin" }]
      : []),
  ];

  const useSidebar = layoutMode === "sidebar-footer" && pathname !== "/";

  return (
    <div className="sh-shell">
      <Navbar
        navItems={navItems}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "ar" : "en"))}
        layoutMode={layoutMode}
        onToggleLayout={() =>
          setLayoutMode((prev) =>
            prev === "header-footer" ? "sidebar-footer" : "header-footer"
          )
        }
        showLinks={!useSidebar}
      />

      {useSidebar ? (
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
