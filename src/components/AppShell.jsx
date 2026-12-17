import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3, Bell, BriefcaseBusiness, ChevronDown, FileText, House, LogOut, Mail, Menu, MessageCircle,
  ScrollText, Settings, ShieldCheck, Star, Users, UsersRound, Wallet,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { providerName } from "@/lib/format";
import { roleLabel } from "@/lib/labels";
import LanguageToggle from "./LanguageToggle";
import Logo from "./Logo";
import { Avatar, Dialog } from "./ui";

// The first four entries become the tab bar on phones
function navFor(user, t) {
  const contracts = ["/contracts", t("Contracts", "العقود"), ScrollText];
  const payments = ["/payments", t("Payments", "المدفوعات"), Wallet];
  const chats = ["/chats", t("Messages", "الرسائل"), MessageCircle];
  const invitations = ["/invitations", t("Invitations", "الدعوات"), Mail];
  const home = ["/home", t("Home", "الرئيسية"), House];

  if (user.role === "admin") {
    const isSuper = user.admin_role === "SUPER_ADMIN";
    return [
      ...(isSuper ? [["/admin", t("Overview", "نظرة عامة"), BarChart3]] : []),
      ["/admin/verification", t("Verification", "التوثيق"), ShieldCheck],
      payments,
      ["/posts", t("Jobs", "المشاريع"), BriefcaseBusiness],
      contracts,
      ["/admin/users", t("Users", "المستخدمون"), Users],
      ["/admin/reviews", t("Reviews", "التقييمات"), Star],
      ...(isSuper ? [["/admin/team", t("Admin team", "فريق الإدارة"), UsersRound]] : []),
    ];
  }
  if (user.role === "provider") {
    return [
      home,
      ["/posts", t("Find jobs", "ابحث عن مشاريع"), BriefcaseBusiness],
      ["/applications", t("My offers", "عروضي"), FileText],
      contracts,
      chats,
      invitations,
      payments,
    ];
  }
  return [
    home,
    ["/posts", t("My jobs", "مشاريعي"), BriefcaseBusiness],
    ["/providers", t("Find pros", "مقدمو الخدمة"), Users],
    contracts,
    chats,
    ["/applications", t("Offers", "العروض"), FileText],
    invitations,
    payments,
  ];
}

const Count = ({ value }) =>
  value > 0 && (
    <span className="grid min-w-5 animate-fade place-items-center rounded-full bg-clay px-1.5 text-[11px] leading-5 font-medium text-white">
      {value > 99 ? "99+" : value}
    </span>
  );

function NavItem({ item: [to, label, Icon], count }) {
  return (
    <NavLink
      to={to}
      end={to === "/admin"}
      viewTransition
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-full px-4 transition duration-300 ease-soft ${
          isActive ? "bg-clay-soft font-medium text-clay-deep" : "text-ink-2 hover:bg-sand hover:text-ink"
        }`
      }
    >
      <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
      <span className="flex-1">{label}</span>
      <Count value={count} />
    </NavLink>
  );
}

// Top-right account pill. Clients and admins: the whole pill opens the menu.
// Providers: the pill opens their public profile, and the arrow beside it opens the menu.
function AccountMenu({ user, name }) {
  const { logout } = useAuth();
  const { t } = useLang();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  const isProvider = user.role === "provider";

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !box.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const person = (
    <>
      <Avatar name={name} seed={user.u_id} size="size-9" />
      <span className="hidden text-start leading-tight sm:block">
        <span className="block max-w-40 truncate text-sm font-medium">{name}</span>
        <span className="block text-xs text-ink-3">{roleLabel(user, t)}</span>
      </span>
    </>
  );
  const arrow = <ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" className={`shrink-0 text-ink-3 transition-transform duration-300 ease-soft ${open ? "rotate-180" : ""}`} />;
  const toggle = { ref: trigger, type: "button", "aria-expanded": open, "aria-controls": "account-menu", onClick: () => setOpen(!open) };
  const item = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-ink-2 transition duration-300 hover:bg-sand hover:text-ink";

  return (
    <div ref={box} className="relative ms-2" onBlur={(e) => e.relatedTarget && !box.current.contains(e.relatedTarget) && setOpen(false)}>
      {isProvider ? (
        <div className="flex items-center">
          <Link to="/providers/me" viewTransition aria-label={t(`${name}, open my profile`, `${name}، افتح صفحتي`)} title={t("My profile and portfolio", "صفحتي وأعمالي")} className="flex items-center gap-3 rounded-full p-1 transition duration-300 hover:bg-sand sm:pe-3">
            {person}
          </Link>
          <button {...toggle} aria-label={t("Account menu", "قائمة الحساب")} className="grid h-11 w-9 place-items-center rounded-full transition duration-300 hover:bg-sand">{arrow}</button>
        </div>
      ) : (
        <button {...toggle} aria-label={t(`${name}, account menu`, `${name}، قائمة الحساب`)} className="flex items-center gap-1.5 rounded-full p-1 pe-2 transition duration-300 hover:bg-sand sm:gap-3 sm:pe-3">
          {person}
          {arrow}
        </button>
      )}
      {open && (
        <div id="account-menu" className="absolute end-0 top-full mt-2 w-56 animate-rise rounded-2xl bg-paper p-2 shadow-xl ring-1 shadow-ink/10 ring-line">
          <p className="truncate px-3 pt-1.5 pb-2 text-sm font-medium sm:hidden" dir="auto">{name}</p>
          <Link to="/settings" viewTransition onClick={() => setOpen(false)} className={item}>
            <Settings size={18} strokeWidth={1.7} aria-hidden="true" />{t("Settings", "الإعدادات")}
          </Link>
          <button type="button" onClick={logout} className={item}>
            <LogOut size={18} strokeWidth={1.7} className="rtl:-scale-x-100" aria-hidden="true" />{t("Log out", "تسجيل الخروج")}
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppShell() {
  const { user } = useAuth();
  const { t } = useLang();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: unread = 0 } = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: api.notifications.unread,
    refetchInterval: 30_000,
  });
  const { data: chats = [] } = useQuery({
    queryKey: ["chats"],
    queryFn: api.chats.list,
    enabled: user.role !== "admin",
    refetchInterval: 20_000,
  });
  const unreadChats = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
  const countFor = (to) => (to === "/chats" ? unreadChats : 0);

  useEffect(() => setMenuOpen(false), [pathname]);

  const nav = navFor(user, t);
  const name = providerName({ ...user, ...user.provider });
  const mainLabel = t("Main", "القائمة الرئيسية");

  return (
    <div className="mx-auto flex max-w-[1320px]">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto px-5 py-7 lg:flex">
        <Link to={nav[0][0]} viewTransition className="mb-8 self-start px-3"><Logo /></Link>
        <nav aria-label={mainLabel} className="space-y-1">
          {nav.map((item) => <NavItem key={item[0]} item={item} count={countFor(item[0])} />)}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 px-4 pb-28 sm:px-8 lg:pb-16">
        <div className="sticky top-0 z-20 -mx-4 flex h-[72px] items-center gap-1 bg-plaster/90 px-4 backdrop-blur-md sm:-mx-8 sm:px-8">
          <Link to={nav[0][0]} viewTransition className="lg:hidden"><Logo /></Link>
          <LanguageToggle compact className="ms-auto" />
          <NavLink
            to="/notifications"
            viewTransition
            aria-label={t(`Notifications, ${unread} unread`, `الإشعارات، ${unread} غير مقروء`)}
            className={({ isActive }) =>
              `relative grid size-11 shrink-0 place-items-center rounded-full transition duration-300 ${
                isActive ? "bg-clay-soft text-clay-deep" : "text-ink-2 hover:bg-sand hover:text-ink"
              }`
            }
          >
            <Bell size={20} strokeWidth={1.7} />
            <span className="absolute start-5 top-0.5"><Count value={unread} /></span>
          </NavLink>
          <AccountMenu user={user} name={name} />
        </div>

        <main style={{ viewTransitionName: "page" }} className="pt-4">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label={mainLabel}
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-paper/95 px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
      >
        {nav.slice(0, 4).map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin"}
            viewTransition
            className={({ isActive }) =>
              `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] transition duration-300 ${
                isActive ? "font-medium text-clay-deep" : "text-ink-3"
              }`
            }
          >
            <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
            <span className="max-w-full truncate">{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] text-ink-3"
        >
          <span className="relative">
            <Menu size={21} strokeWidth={1.7} aria-hidden="true" />
            {unreadChats > 0 && <span className="absolute -end-1 -top-0.5 size-2 rounded-full bg-clay" />}
          </span>
          {t("More", "المزيد")}
        </button>
      </nav>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={t("More", "المزيد")}>
        <nav className="-mx-2 space-y-1">
          {nav.slice(4).map((item) => <NavItem key={item[0]} item={item} count={countFor(item[0])} />)}
        </nav>
      </Dialog>
    </div>
  );
}
