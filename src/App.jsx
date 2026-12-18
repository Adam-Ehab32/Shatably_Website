import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppShell from "@/components/AppShell";
import { Crashed, NotFound } from "@/components/ErrorScreen";
import { LogoMark } from "@/components/Logo";
import { RouteSkeleton } from "@/components/skeletons";
import { Button, Empty } from "@/components/ui";
import { AuthProvider, homeFor, useAuth } from "@/lib/auth";
import { errorText } from "@/lib/errors";
import { LanguageProvider, useLang } from "@/lib/i18n";
import { ToastProvider } from "@/lib/toast";
import Landing from "@/pages/Landing";
import Login from "@/pages/auth/Login";

// Split by area, so visitors only download the landing and log-in pages
const page = (load, name = "default") => {
  const Page = lazy(() => load().then((m) => ({ default: m[name] })));
  return <Page />;
};
const password = () => import("@/pages/auth/Password");
const postForm = () => import("@/pages/PostForm");
const offerForm = () => import("@/pages/OfferForm");
const offers = () => import("@/pages/Offers");
const providers = () => import("@/pages/Providers");
const contracts = () => import("@/pages/Contracts");
const chats = () => import("@/pages/Chats");
const moderation = () => import("@/pages/admin/Moderation");

function Splash() {
  return <div className="grid min-h-dvh place-items-center"><LogoMark className="size-14 animate-pulse" /></div>;
}

function Root() {
  return <><Suspense fallback={<Splash />}><Outlet /></Suspense><ScrollRestoration /></>;
}

// Wait for the session check, and send people where they belong
function SignedIn({ roles }) {
  const { user, loading, failed, retry } = useAuth();
  const { t } = useLang();
  if (loading) return <Splash />;
  if (failed) return <div className="mx-auto max-w-lg px-5 pt-32"><Empty title={t("Can't open your account", "تعذّر فتح حسابك")} action={<Button onClick={() => retry()}>{t("Try again", "إعادة المحاولة")}</Button>}>{errorText(failed, t)}</Empty></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role === "admin" ? user.admin_role : user.role)) return <NotFound />;
  return <Suspense fallback={<RouteSkeleton />}><Outlet /></Suspense>;
}

// Log-in pages: someone already signed in goes to where their kind of account starts
function Guest() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <Navigate to={homeFor(user)} replace /> : <Outlet />;
}

const MODERATORS = ["SUPER_ADMIN", "MODERATOR"];
const moved = (from, to) => ({ path: from, element: <Navigate to={to} replace /> });

// Paths match the links inside backend notifications and emails: /posts/:id, /contracts/:id,
// /applications/:id, /chats/:id, /providers/me, /settings and /reset-password.
const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <Crashed />,
    children: [
      { path: "/", element: <Landing /> },
      { path: "/reset-password", element: page(password, "ResetPassword") },
      {
        element: <Guest />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/register", element: page(() => import("@/pages/auth/Register")) },
          { path: "/forgot-password", element: page(password, "ForgotPassword") },
        ],
      },
      {
        element: <SignedIn />,
        children: [
          {
            element: <AppShell />,
            children: [
              {
                element: <SignedIn />,
                errorElement: <Crashed />,
                children: [
                  { path: "/home", element: page(() => import("@/pages/Home")) },
                  { path: "/posts", element: page(() => import("@/pages/Posts")) },
                  { path: "/posts/:postId", element: page(() => import("@/pages/PostDetails")) },
                  { path: "/providers", element: page(providers, "Providers") },
                  { path: "/providers/:providerId", element: page(providers, "ProviderProfile") },
                  { path: "/applications", element: page(offers, "Offers") },
                  { path: "/applications/:appId", element: page(offers, "OfferDetails") },
                  { path: "/invitations", element: page(offers, "Invitations") },
                  { path: "/contracts", element: page(contracts, "Contracts") },
                  { path: "/contracts/:contractId", element: page(contracts, "ContractDetails") },
                  { path: "/payments", element: page(() => import("@/pages/Payments")) },
                  { path: "/notifications", element: page(() => import("@/pages/Notifications")) },
                  { path: "/settings", element: page(() => import("@/pages/Settings")) },
                  { path: "*", element: <NotFound /> },
                ],
              },
              { element: <SignedIn roles={["client"]} />, errorElement: <Crashed />, children: [
                { path: "/posts/new", element: page(postForm, "NewPost") },
                { path: "/posts/:postId/edit", element: page(postForm, "EditPost") },
              ] },
              { element: <SignedIn roles={["provider"]} />, errorElement: <Crashed />, children: [
                { path: "/posts/:postId/apply", element: page(offerForm, "NewOffer") },
                { path: "/applications/:appId/edit", element: page(offerForm, "EditOffer") },
              ] },
              { element: <SignedIn roles={["client", "provider"]} />, errorElement: <Crashed />, children: [
                { path: "/chats/:chatId?", element: page(chats) },
              ] },
              { element: <SignedIn roles={MODERATORS} />, errorElement: <Crashed />, children: [
                { path: "/admin/verification", element: page(moderation, "Verification") },
                { path: "/admin/users", element: page(moderation, "UsersPage") },
                { path: "/admin/reviews", element: page(moderation, "ReviewsPage") },
              ] },
              { element: <SignedIn roles={["SUPER_ADMIN"]} />, errorElement: <Crashed />, children: [
                { path: "/admin", element: page(() => import("@/pages/admin/Overview")) },
                { path: "/admin/reports", element: page(() => import("@/pages/admin/Reports")) },
                { path: "/admin/team", element: page(moderation, "TeamPage") },
              ] },
            ],
          },
        ],
      },
      // Addresses from the previous version of the site
      moved("/dashboard", "/home"),
      moved("/jobs", "/posts"),
      moved("/proposals", "/applications"),
      moved("/milestones", "/contracts"),
      moved("/messages", "/chats"),
      moved("/activity", "/notifications"),
    ],
  },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Retry lost connections and server errors, never a clear "no"
      retry: (count, err) => count < 2 && (!err.status || err.status >= 500),
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
