import { useId } from "react";
import { useLang } from "@/lib/i18n";
import { toggleTheme, useTheme } from "@/lib/theme";

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

// The sun pulls in its rays and a shadow slides across it to leave a moon. The motion is in index.css.
export default function ThemeToggle({ className = "" }) {
  const { t } = useLang();
  const dark = useTheme() === "dark";
  const cut = useId();
  const label = dark ? t("Switch to light mode", "التبديل إلى الوضع الفاتح") : t("Switch to dark mode", "التبديل إلى الوضع الداكن");
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => toggleTheme(e.currentTarget)}
      className={`grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition duration-300 hover:bg-sand hover:text-ink active:scale-90 ${className}`}
    >
      <svg viewBox="0 0 24 24" width="21" height="21" className="theme-icon" aria-hidden="true">
        <mask id={cut}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="bite" cx="17" cy="7" r="7.5" fill="#000" />
        </mask>
        <circle className="disc" cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${cut})`} />
        <g className="rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          {RAYS.map((turn) => <path key={turn} d="M12 1.8v2.4" transform={`rotate(${turn} 12 12)`} />)}
        </g>
      </svg>
    </button>
  );
}
