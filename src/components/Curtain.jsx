import { LogoMark } from "@/components/Logo";
import { useLang } from "@/lib/i18n";

const CHIPS = ["#eecdb9", "#f3e0b8", "#cddbc6", "#c9dae1"];

// Coming in or going out: a fresh coat of plaster rolls over the screen while the app changes
// underneath, then lifts off the page you land on.
//   kind "in": logging in, "new": just signed up, "out": logging out
export default function Curtain({ kind, name, lifting }) {
  const { t } = useLang();
  const [title, note] = {
    in: [name ? t(`Welcome back, ${name}`, `أهلًا بعودتك، ${name}`) : t("Welcome back", "أهلًا بعودتك"), t("Getting your space ready…", "نجهّز مساحتك…")],
    new: [name ? t(`Welcome to Shatably, ${name}`, `أهلًا بك في شطبلي، ${name}`) : t("Welcome to Shatably", "أهلًا بك في شطبلي"), t("Setting up your account…", "نجهّز حسابك…")],
    out: [t("See you soon", "نراك قريبًا"), t("Logging you out…", "جارٍ تسجيل خروجك…")],
  }[kind];

  return (
    <div
      role="status"
      className={`fixed inset-0 z-[200] overflow-hidden transition-opacity duration-500 ease-soft ${lifting ? "pointer-events-none opacity-0" : ""}`}
    >
      <div className="curtain-coat absolute inset-0 grid place-items-center bg-plaster px-5">
        <div className="flex animate-rise flex-col items-center text-center [animation-delay:350ms]">
          <LogoMark className="size-16" />
          <p className="mt-5 font-display text-2xl" dir="auto">{title}</p>
          <p className="mt-1 text-sm text-ink-3">{note}</p>
          <span className="mt-6 flex gap-2" aria-hidden="true">
            {CHIPS.map((color, i) => (
              <span key={color} className="size-3 animate-rise rounded-full" style={{ backgroundColor: color, animationDelay: `${500 + i * 70}ms` }} />
            ))}
          </span>
        </div>
      </div>
      {/* The roller laying the coat down */}
      <div className="curtain-roller absolute inset-y-0 start-0 w-3.5 rounded-full bg-clay shadow-[0_0_28px_rgb(166_95_64/0.45)]" aria-hidden="true" />
    </div>
  );
}
