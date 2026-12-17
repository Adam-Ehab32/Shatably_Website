import { useLang } from "@/lib/i18n";

// The house, tile and roller from the Shatably logo, redrawn as a vector
export const LogoMark = ({ className = "size-9" }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <g stroke="var(--color-ink)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 21 24 5l8 6.4V8h6v8.2L44 21" strokeWidth="3.6" />
      <path d="M10 21v21h20" strokeWidth="3.6" />
      <path d="m27 33 8-8" strokeWidth="6" />
      <path d="M37 26c4 1 2 5 0 7l4 6" strokeWidth="2.4" />
    </g>
    <rect x="18.5" y="15.5" width="11" height="11" rx="1.5" transform="rotate(45 24 21)" fill="#b46a49" />
  </svg>
);

export default function Logo() {
  const { t } = useLang();
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-lg font-medium text-ink">
      <LogoMark />
      {/* The smallest phones need the room for the header buttons */}
      <span className="max-[379px]:sr-only">{t("Shatably", "شطبلي")}</span>
    </span>
  );
}
