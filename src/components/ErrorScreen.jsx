import { useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useRouteError } from "react-router-dom";
import LanguageToggle from "@/components/LanguageToggle";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button, ButtonLink, buttonClass } from "@/components/ui";
import { homeFor, useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

// Tiles take their colours from the theme, so the wall dims with the rest of the room after dark
const TILE = 64;
const GAP = 8;
const FILLS = ["var(--color-sand-deep)", "var(--color-mist-soft)", "var(--color-line)", "var(--color-sage-soft)", "var(--color-honey-soft)", "var(--color-clay-soft)"];
const SLOT = { row: 1, col: 2 };
const at = (i) => 28 + i * (TILE + GAP);

// A freshly tiled wall with one tile out of place: hovering over its gap (missing page) or cracked (crash)
function TileWall({ cracked }) {
  const { t } = useLang();
  const sx = at(SLOT.col);
  const sy = at(SLOT.row);
  const tiles = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 4; col++)
      if (row !== SLOT.row || col !== SLOT.col)
        tiles.push(<rect key={`${row}-${col}`} x={at(col)} y={at(row)} width={TILE} height={TILE} rx="6" fill={FILLS[(row * 4 + col * 3) % FILLS.length]} className="animate-fade" style={{ animationDelay: `${(row + col) * 60}ms` }} />);

  const clayTile = (
    <>
      <rect x={sx + 4} y={sy + 4} width={TILE - 8} height={TILE - 8} rx="6" fill="#b46a49" />
      <path d={`M${sx + 14} ${sy + 18}h14`} stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
    </>
  );

  return (
    <svg viewBox="0 0 336 312" className="w-full max-w-md" role="img" aria-label={cracked ? t("A tiled wall with one cracked tile", "حائط سيراميك به بلاطة مشروخة") : t("A tiled wall with one tile missing", "حائط سيراميك تنقصه بلاطة")}>
      <rect width="336" height="264" rx="28" fill="var(--color-sand)" />
      <rect y="264" width="336" height="48" rx="14" fill="var(--color-sand-deep)" />
      {tiles}

      {cracked ? (
        <>
          {clayTile}
          <path d={`M${sx + 22} ${sy + 4}l8 16-10 10 14 12-6 18`} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" className="sweep" />
          <path d={`M${sx + 40} ${sy + TILE}v46`} stroke="#b46a49" strokeWidth="5" strokeLinecap="round" className="drip" />
          <path d="M214 284l8-6 6 8-9 4ZM236 290l6-5 4 6-6 3Z" fill="#b46a49" opacity=".8" />
        </>
      ) : (
        <>
          <rect x={sx} y={sy} width={TILE} height={TILE} rx="6" fill="none" stroke="var(--color-line-strong)" strokeWidth="2" strokeDasharray="6 6" />
          <ellipse cx={sx + TILE / 2} cy={sy + TILE / 2 + 8} rx="20" ry="6" fill="var(--color-shade)" opacity=".1" />
          <g className="tile-drop">
            <g className="tile-hover" style={{ translate: "0 -18px" }}>{clayTile}</g>
          </g>
        </>
      )}

      {/* Bucket of grout and a trowel, waiting by the wall */}
      <path d="M36 300l4-34h40l4 34a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6Z" fill="var(--color-paper)" stroke="var(--color-line-strong)" strokeWidth="2" />
      <path d="M38 266q22-26 44 0" stroke="var(--color-ink-3)" strokeWidth="2.5" fill="none" />
      <ellipse cx="60" cy="266" rx="20" ry="4" fill="var(--color-line-strong)" />
      <path d="M262 298l40-14 6 10-40 14Z" fill="var(--color-ink-3)" />
      <path d="M302 284l16-6" stroke="#8d6748" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

// The error takes the whole window: the app's menus and account stay hidden and out of reach behind it,
// wherever in the app the error happened
function ErrorLayout({ cracked, eyebrow, title, children, actions }) {
  const { user } = useAuth();
  useLayoutEffect(() => {
    const app = document.getElementById("root");
    const html = document.documentElement;
    app.inert = true;
    html.style.overflow = "hidden";
    return () => {
      app.inert = false;
      html.style.overflow = "";
    };
  }, []);

  return createPortal(
    <div style={{ viewTransitionName: "page" }} className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-plaster">
      <header className="mx-auto flex h-20 w-full max-w-6xl shrink-0 items-center gap-1 px-5">
        <Link to={homeFor(user)} className="me-auto"><Logo /></Link>
        <LanguageToggle />
        <ThemeToggle />
      </header>
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-10 px-5 pt-4 pb-16 md:grid-cols-[1.1fr_1fr]">
        <div className="flex justify-center"><TileWall cracked={cracked} /></div>
        <div className="stagger">
          <p className="font-display text-sm tracking-wide text-clay">{eyebrow}</p>
          <h1 className="mt-2 text-[30px] sm:text-[34px]">{title}</h1>
          <p className="mt-3 max-w-md text-ink-2">{children}</p>
          <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
        </div>
      </main>
    </div>,
    document.body
  );
}

export function NotFound() {
  const { t } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <ErrorLayout
      eyebrow={t("404 · A tile is missing", "404 · بلاطة ناقصة")}
      title={t("We couldn't find this page", "لم نجد هذه الصفحة")}
      actions={
        <>
          <ButtonLink to={homeFor(user)}>{t("Take me home", "خذني للرئيسية")}</ButtonLink>
          {/* Only when there's a page of ours to go back to, not another site */}
          {window.history.state?.idx > 0 && <Button variant="quiet" onClick={() => navigate(-1)}>{t("Go back", "رجوع")}</Button>}
        </>
      }
    >
      {t("The link may be old, or the page belongs to another kind of account.", "قد يكون الرابط قديمًا، أو تخص الصفحة نوعًا آخر من الحسابات.")}
    </ErrorLayout>
  );
}

export function Crashed() {
  const { t } = useLang();
  const { user } = useAuth();
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);
  return (
    <ErrorLayout
      cracked
      eyebrow={t("Something cracked", "حدث شرخ")}
      title={t("This page stopped working", "توقفت هذه الصفحة عن العمل")}
      actions={
        <>
          <Button onClick={() => window.location.reload()}>{t("Reload", "إعادة تحميل")}</Button>
          {/* A full load, so a broken page can't take the next one down with it */}
          <a href={homeFor(user)} className={buttonClass("quiet")}>{t("Take me home", "خذني للرئيسية")}</a>
        </>
      }
    >
      {t("Reloading usually fixes it. If it keeps happening, try again in a few minutes.", "إعادة التحميل تحل المشكلة غالبًا. إن تكرر الأمر، حاول بعد بضع دقائق.")}
    </ErrorLayout>
  );
}
