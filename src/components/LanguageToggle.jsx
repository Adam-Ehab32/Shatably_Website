import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function LanguageToggle({ className = "", compact }) {
  const { t, isAr, toggle } = useLang();
  return (
    <button
      type="button"
      lang={isAr ? "en" : "ar"}
      aria-label={t("العربية", "English")}
      onClick={toggle}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm text-ink-2 transition duration-300 hover:bg-sand hover:text-ink ${className}`}
    >
      <Languages size={18} strokeWidth={1.7} aria-hidden="true" />
      <span className={compact ? "max-sm:hidden" : undefined}>{t("العربية", "English")}</span>
    </button>
  );
}
