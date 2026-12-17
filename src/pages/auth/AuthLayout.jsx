import { Link } from "react-router-dom";
import LanguageToggle from "@/components/LanguageToggle";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

export const textLink = "font-medium text-clay underline-offset-4 transition-colors hover:text-clay-deep hover:underline";

export default function AuthLayout({ title, intro, wide, children, footer }) {
  return (
    <div style={{ viewTransitionName: "page" }} className="min-h-dvh">
      <header className="mx-auto flex h-20 max-w-6xl items-center gap-1 px-5">
        <Link to="/" viewTransition className="me-auto"><Logo /></Link>
        <LanguageToggle />
        <ThemeToggle />
      </header>
      <main className={`mx-auto px-5 pt-6 pb-20 sm:pt-12 ${wide ? "max-w-2xl" : "max-w-md"}`}>
        <h1 className="text-[28px]">{title}</h1>
        {intro && <p className="mt-2 text-ink-2">{intro}</p>}
        <div className="mt-8">{children}</div>
        {footer && <p className="mt-8 text-ink-2">{footer}</p>}
      </main>
    </div>
  );
}
