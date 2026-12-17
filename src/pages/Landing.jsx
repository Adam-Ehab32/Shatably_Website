import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import LanguageToggle from "@/components/LanguageToggle";
import Logo, { LogoMark } from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import RoomScene from "@/components/RoomScene";
import { ButtonLink } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { useTitle } from "@/lib/hooks";
import { TRADES, tradeLabel } from "@/lib/labels";

// The bar above each step deepens from bare plaster to finished clay
const COATS = ["var(--color-sand-deep)", "var(--color-wash)", "var(--color-ramp-3)", "var(--color-clay)"];

export default function Landing() {
  const { t } = useLang();
  const { user } = useAuth();
  useTitle("");

  const steps = [
    [t("Describe the job", "صِف المشروع"), t("Say what needs doing, add photos, and set a budget if you have one.", "اكتب المطلوب، وأضف الصور والميزانية إن وُجدت.")],
    [t("Compare offers", "قارن العروض"), t("Each offer comes with a price, a duration and a stage-by-stage plan.", "كل عرض يأتي بالسعر والمدة وخطة مقسّمة على مراحل.")],
    [t("Approve each stage", "اعتمد كل مرحلة"), t("Work moves in stages. Check each one, then approve it or ask for changes.", "يسير العمل على مراحل. راجع كل مرحلة، ثم اعتمدها أو اطلب تعديلات.")],
    [t("Pay as you go", "ادفع أولًا بأول"), t("Payment is due only after you approve a stage, and our team checks every receipt.", "لا يُستحق الدفع إلا بعد اعتمادك للمرحلة، وفريقنا يراجع كل إيصال.")],
  ];

  const sides = [
    {
      bg: "bg-wash",
      title: t("For homeowners", "لأصحاب البيوت"),
      points: [
        t("Papers are checked before anyone can make an offer", "نراجع أوراق مقدم الخدمة قبل أن يقدّم أي عرض"),
        t("The full price is split into stages up front", "السعر الكامل مقسّم على مراحل من البداية"),
        t("Message your professional directly", "تواصل مباشرة مع مقدم الخدمة"),
      ],
      to: "/register",
      cta: t("Post a job", "أضف مشروعك"),
    },
    {
      bg: "bg-leaf",
      title: t("For professionals", "لمقدمي الخدمة"),
      points: [
        t("Jobs matched to your trades and city", "مشاريع تناسب تخصصك ومدينتك"),
        t("Set your own price, dates and stages", "حدّد سعرك ومواعيدك ومراحل العمل"),
        t("Build a portfolio from completed contracts", "كوّن معرض أعمال من عقودك المكتملة"),
      ],
      to: "/register?as=provider",
      cta: t("Create a professional account", "أنشئ حساب مقدم خدمة"),
    },
  ];

  return (
    <div style={{ viewTransitionName: "page" }}>
      <header className="mx-auto flex h-20 max-w-6xl items-center gap-1 px-5">
        <Link to="/" className="me-auto"><Logo /></Link>
        <LanguageToggle compact />
        <ThemeToggle />
        {!user && <ButtonLink to="/login" variant="plain" size="sm">{t("Log in", "تسجيل الدخول")}</ButtonLink>}
        <ButtonLink to={user ? "/home" : "/register"} size="sm" className={user ? "" : "max-sm:hidden"}>
          {user ? t("Open my account", "افتح حسابي") : t("Join Shatably", "انضم إلى شطبلي")}
        </ButtonLink>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-8 pb-20 sm:pt-12 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pb-28">
          <div className="stagger">
            <h1 className="text-[34px] !leading-[1.3] sm:text-[44px]">
              {t("Your home, finished the way you pictured it", "بيتك، متشطّب زي ما اتخيلته")}
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink-2">
              {t(
                "Find verified painters, tilers, plumbers and finishing companies across Egypt. Agree on clear stages, and pay for each one only after you approve it.",
                "اعثر على نقاشين ومبلطين وسباكين وشركات تشطيب موثّقين في مصر. اتفق على مراحل واضحة، وادفع لكل مرحلة بعد اعتمادها فقط."
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={user ? "/home" : "/register"}>
                {user ? t("Open my account", "افتح حسابي") : t("Post a job", "أضف مشروعك")}
              </ButtonLink>
              {!user && (
                <ButtonLink to="/register?as=provider" variant="quiet">{t("I'm a professional", "أنا مقدم خدمة")}</ButtonLink>
              )}
            </div>
          </div>
          <RoomScene />
        </section>

        <section className="bg-sand/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-xl text-[26px] sm:text-[32px]">{t("From bare wall to handover", "من الحائط إلى التسليم")}</h2>
            <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([title, text], i) => (
                <li key={title}>
                  <span className="mb-5 block h-2 rounded-full" style={{ backgroundColor: COATS[i] }} aria-hidden="true" />
                  <h3 className="text-lg">{title}</h3>
                  <p className="mt-1.5 text-ink-2">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <h2 className="text-[26px] sm:text-[32px]">{t("Sixteen trades, one place", "ستة عشر تخصصًا في مكان واحد")}</h2>
              <p className="mt-3 max-w-sm text-ink-2">
                {t(
                  "Ask for one person or a whole team. A single job can list every trade it needs.",
                  "اطلب فنيًا واحدًا أو فريقًا كاملًا. يمكن لمشروع واحد أن يضم كل التخصصات التي يحتاجها."
                )}
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.entries(TRADES).map(([code, [, , Icon, color]]) => (
                <li key={code} className="overflow-hidden rounded-2xl bg-paper ring-1 ring-line transition duration-500 ease-soft hover:-translate-y-1">
                  <span className="tint grid h-20 place-items-center" style={{ "--tint": color }}>
                    <Icon size={24} strokeWidth={1.4} className="text-ink/75" aria-hidden="true" />
                  </span>
                  <span className="block px-3 py-3 text-center text-sm">{tradeLabel(code, t)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="grid overflow-hidden rounded-[36px] md:grid-cols-2">
            {sides.map(({ bg, title, points, to, cta }) => (
              <div key={title} className={`${bg} flex flex-col p-8 sm:p-12`}>
                <h2 className="text-2xl">{title}</h2>
                <ul className="mt-6 mb-9 space-y-3">
                  {points.map((point) => (
                    <li key={point} className="flex gap-3"><Check size={18} className="mt-1 shrink-0" aria-hidden="true" />{point}</li>
                  ))}
                </ul>
                {!user && <ButtonLink to={to} className="mt-auto self-start !bg-ink !text-plaster hover:!bg-ink/85">{cta}</ButtonLink>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-8 text-sm text-ink-2">
          <LogoMark className="size-7" />
          {t("Shatably. Home finishing in Egypt.", "شطبلي. تشطيب البيوت في مصر.")}
        </div>
      </footer>
    </div>
  );
}
