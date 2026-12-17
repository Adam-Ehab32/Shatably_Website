// Dashboard pieces. Marks grow in once, then glide to their new size when the numbers change.
import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChartColumn, Table2 } from "lucide-react";
import { date, money } from "@/lib/format";
import { calm } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { IconButton, Segmented } from "./ui";

// One meaning per colour in every status chart, defined in index.css. Both themes are checked for colour-blind
// separation; labels are always shown too.
export const STATE = { done: "var(--color-done)", moving: "var(--color-moving)", waiting: "var(--color-waiting)", stopped: "var(--color-stopped)", gone: "var(--color-gone)" };

// Counts from the last value to the new one
export function CountUp({ value, format = (n) => Math.round(n) }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = from.current;
    if (calm() || start === value) {
      from.current = value;
      setShown(value);
      return;
    }
    let frame;
    const began = performance.now();
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - began) / 900));
      from.current = start + (value - start) * (1 - (1 - p) ** 4);
      if (p === 1) from.current = value;
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true">{format(shown)}</span>
    </>
  );
}

// Change against the previous period. `points` compares two percentages.
export function Delta({ now, before, points }) {
  const { t } = useLang();
  if (now === null || before === null || before === undefined || (!now && !before)) return null;
  const change = points ? now - before : before ? ((now - before) / before) * 100 : null;
  const size = change === null ? 0 : Math.abs(change);
  const flat = change !== null && Math.round(size * 10) === 0;
  const up = change === null || change > 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const number = size >= 1000 ? `${Math.round(size / 100)}×` : `${size.toFixed(size < 10 ? 1 : 0)}${points ? t(" pt", " نقطة") : "%"}`;
  return (
    <span className={`inline-flex animate-fade items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap [animation-delay:500ms] ${flat ? "bg-sand text-ink-2" : up ? "bg-sage-soft text-sage-ink" : "bg-rose-soft text-rose-ink"}`}>
      {!flat && <Arrow size={13} strokeWidth={2.2} aria-hidden="true" />}
      {change === null ? t("New", "جديد") : flat ? t("No change", "بدون تغيير") : <><span className="sr-only">{up ? t("up", "ارتفاع") : t("down", "انخفاض")} </span><bdi>{number}</bdi></>}
    </span>
  );
}

/* ── Money by month, drawn in blocks ─────────────────── */

const ROWS = 12;
// The smallest tidy block that lets the tallest month fit
function blockSize(max) {
  const raw = Math.max(max, 1) / ROWS;
  const unit = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((k) => k * unit).find((v) => v * ROWS >= max);
}

export function BlockChart({ months, inRange }) {
  const { t, lang } = useLang();
  const [metric, setMetric] = useState("collected");
  const [table, setTable] = useState(false);
  const [active, setActive] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(id);
  }, []);

  const values = months.map((m) => Number(m[metric]));
  const max = Math.max(0, ...values);
  const block = blockSize(max);
  const best = max > 0 ? values.indexOf(max) : -1;
  const short = (n) => new Intl.NumberFormat("en-US", { notation: n >= 10_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
  const monthName = (key, long) => date(`${key}-15`, lang, long ? { month: "long", year: "numeric" } : { month: "short" });
  const focus = active ?? best;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">{t("Money by month", "الأموال حسب الشهر")}</h2>
          <p className="text-sm text-ink-3">
            {max > 0 && !table ? t(`One block is about ${money(block, lang)}`, `كل مربع يساوي حوالي ${money(block, lang)}`) : t("Confirmed payments", "الدفعات المؤكدة")}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Segmented label={t("Show", "اعرض")} value={metric} onChange={setMetric} options={[["collected", t("Collected", "المحصّل")], ["revenue", t("Revenue", "الإيرادات")]]} />
          <IconButton label={table ? t("Show as chart", "عرض كرسم") : t("Show as table", "عرض كجدول")} onClick={() => setTable(!table)}>
            {table ? <ChartColumn size={18} strokeWidth={1.7} /> : <Table2 size={18} strokeWidth={1.7} />}
          </IconButton>
        </div>
      </div>

      {table ? (
        <div className="max-h-72 animate-fade overflow-auto">
          <table className="w-full text-start tabular-nums">
            <thead><tr className="text-sm text-ink-3">{[t("Month", "الشهر"), t("Payments", "الدفعات"), t("Collected", "المحصّل"), t("Revenue", "الإيرادات")].map((h) => <th key={h} className="py-2 pe-4 text-start font-normal">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line border-t border-line">
              {months.map((m) => <tr key={m.month}><th className="py-2 pe-4 text-start font-medium whitespace-nowrap">{monthName(m.month, true)}</th><td className="pe-4">{m.completedPayments}</td><td className="pe-4 whitespace-nowrap">{money(m.collected, lang)}</td><td className="whitespace-nowrap">{money(m.revenue, lang)}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative flex gap-3">
          <div className="flex h-[188px] flex-col justify-between pb-px text-end text-xs text-ink-3 tabular-nums" aria-hidden="true">
            {max > 0 && [ROWS, ROWS / 2, 0].map((n) => <span key={n} className="-my-2">{short(n * block)}</span>)}
          </div>
          <ul className="flex min-w-0 flex-1" onPointerLeave={() => setActive(null)}>
            {months.map((m, i) => {
              const lit = values[i] > 0 ? Math.max(1, Math.round(values[i] / block)) : 0;
              const scoped = inRange(m.month);
              return (
                <li key={m.month} className="relative min-w-0 flex-1">
                  <button
                    type="button"
                    aria-label={`${monthName(m.month, true)}: ${money(values[i], lang)}`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="flex w-full cursor-default flex-col items-center rounded-lg px-0.5"
                  >
                    <span className={`flex h-[188px] w-full max-w-7 flex-col-reverse gap-1 transition-opacity duration-300 ${active !== null && active !== i ? "opacity-45" : ""}`}>
                      {Array.from({ length: ROWS }, (_, r) => {
                        const on = ready && r < lit;
                        return (
                          <span
                            key={r}
                            className="flex-1 rounded-[3.5px] transition-[background-color,scale] duration-500 ease-soft"
                            style={{ backgroundColor: on ? (scoped ? "var(--color-clay)" : "var(--color-ramp-3)") : "var(--color-sand)", scale: ready ? 1 : 0.6, transitionDelay: `${i * 22 + r * 24}ms` }}
                          />
                        );
                      })}
                    </span>
                    <span className={`mt-2 w-full text-center text-xs whitespace-nowrap transition-colors duration-300 ${focus === i ? "font-medium text-ink" : "text-ink-3"}`} aria-hidden="true">
                      {months.length <= 12 || i % 3 === 0 ? <span className={i % 2 && months.length <= 12 ? "max-sm:hidden" : ""}>{monthName(m.month)}</span> : "\u00a0"}
                      {i % 2 === 1 && months.length <= 12 && <span className="sm:hidden">{"\u00a0"}</span>}
                    </span>
                  </button>
                  {active === i && (
                    <div role="tooltip" className={`pointer-events-none absolute bottom-full z-10 mb-2 w-max animate-fade rounded-2xl bg-night px-4 py-2.5 text-sm text-chalk ${i < months.length / 2 ? "start-0" : "end-0"}`}>
                      <p className="font-medium">{money(values[i], lang)}</p>
                      <p className="opacity-80">{monthName(m.month, true)}</p>
                      <p className="opacity-80">{t(`Confirmed payments: ${m.completedPayments}`, `الدفعات المؤكدة: ${m.completedPayments}`)}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {max === 0 && <p className="pointer-events-none absolute inset-x-0 top-20 flex animate-fade justify-center text-center"><span className="rounded-2xl bg-paper px-4 py-1.5 text-ink-2">{t("No confirmed payments in these months.", "لا توجد دفعات مؤكدة في هذه الشهور.")}</span></p>}
        </div>
      )}
    </div>
  );
}

/* ── Funnel ──────────────────────────────────────────── */

const STEPS = ["var(--color-clay)", "var(--color-ramp-2)", "var(--color-ramp-3)"];

// steps = [[label, count]], each a part of the one before it
export function Funnel({ steps }) {
  const { isAr } = useLang();
  const total = steps[0][1];
  const share = steps.map(([, n]) => (total ? n / total : 0));
  const tall = (s) => Math.max(3, s * 100);
  const width = 100;
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative flex min-h-32 flex-1">
        <svg viewBox={`0 0 ${width * steps.length} 100`} preserveAspectRatio="none" className={`absolute inset-0 size-full ${isAr ? "-scale-x-100" : ""}`} aria-hidden="true">
          <g key={share.join()} className="sweep">
            {steps.map(([label], i) => {
              const a = tall(share[i]) / 2;
              const b = tall(share[i + 1] ?? share[i]) / 2;
              const x = i * width, flat = x + width * 0.45, end = x + width - (i < steps.length - 1 ? 1 : 0), mid = (flat + end) / 2;
              return <path key={label} fill={total ? STEPS[i] : "var(--color-line)"} d={`M${x} ${50 - a} H${flat} C${mid} ${50 - a} ${mid} ${50 - b} ${end} ${50 - b} V${50 + b} C${mid} ${50 + b} ${mid} ${50 + a} ${flat} ${50 + a} H${x} Z`} />;
            })}
          </g>
        </svg>
        <div className="absolute inset-0 grid items-center" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
          {total > 0 && share.map((s, i) => <span key={i} className="ms-2 w-fit animate-fade rounded-full bg-paper px-2 text-xs leading-5 font-medium shadow-sm shadow-shade/10" style={{ animationDelay: `${300 + i * 160}ms` }}>{Math.round(s * 100)}%</span>)}
        </div>
      </div>
      <dl className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
        {steps.map(([label, n], i) => (
          <div key={label} className="rounded-xl bg-sand/70 px-3 py-2.5">
            <dt className="text-xs text-ink-2"><span aria-hidden="true" className="mb-1.5 block size-2 rounded-[2px]" style={{ backgroundColor: STEPS[i] }} />{label}</dt>
            <dd className="text-lg font-medium"><CountUp value={n} /></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── Parts of a whole ────────────────────────────────── */

const Key = ({ color }) => <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />;
const percent = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// parts = [{ label, value, color }]. 40 ticks, shared out so every non-empty part gets at least one.
const TICKS = 40;
function shareTicks(parts, total) {
  const out = parts.map(({ value }) => (value ? Math.max(1, Math.round((value / total) * TICKS)) : 0));
  for (let diff = TICKS - out.reduce((a, b) => a + b, 0); diff; diff -= Math.sign(diff)) out[out.indexOf(Math.max(...out))] += Math.sign(diff);
  return parts.flatMap(({ color }, i) => Array(out[i]).fill(color));
}
export function TickStrip({ parts }) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const ticks = total ? shareTicks(parts, total) : Array(TICKS).fill("var(--color-line)");
  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="flex min-h-16 flex-1 justify-between gap-[2px] lg:max-h-44" aria-hidden="true">
        {ticks.map((color, i) => <span key={i} className="tick max-w-1.5 flex-1 rounded-full transition-colors duration-500" style={{ backgroundColor: color, animationDelay: `${i * 14}ms`, transitionDelay: `${i * 10}ms` }} />)}
      </div>
      <dl className="mt-5 space-y-2.5">
        {parts.map(({ label, value, color }) => (
          <div key={label} className="flex items-center gap-3">
            <dt className="flex flex-1 items-center gap-3 text-ink-2"><Key color={color} />{label}</dt>
            <dd className="flex items-baseline gap-3 tabular-nums"><span className="text-sm text-ink-3">{percent(value, total)}%</span><span className="min-w-7 text-end font-medium"><CountUp value={value} /></span></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function SplitBar({ title, total, parts, note }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3"><h3 className="text-[15px]">{title}</h3><span className="font-medium tabular-nums"><CountUp value={total} /></span></div>
      <div className="my-2.5 flex h-2 overflow-hidden rounded-full bg-sand" aria-hidden="true">
        <div className="sweep flex size-full gap-0.5">
          {parts.filter((p) => p.value).map(({ label, value, color }) => <span key={label} className="h-full rounded-full transition-[flex-grow] duration-700 ease-soft" style={{ backgroundColor: color, flex: `${value} 1 0` }} />)}
        </div>
      </div>
      <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map(({ label, value, color }) => <div key={label} className={`flex items-center gap-2 ${value ? "" : "opacity-60"}`}><dt className="flex items-center gap-2 text-ink-2"><Key color={color} />{label}</dt><dd className="font-medium">{value}</dd></div>)}
      </dl>
      {note && <p className="mt-2 text-sm text-ink-3">{note}</p>}
    </div>
  );
}

// One measure, several names: same colour, length does the work
export function Bars({ rows }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <dl className="space-y-4">
      {rows.map(([label, n], i) => (
        <div key={label}>
          <div className="flex items-baseline justify-between"><dt className="text-ink-2">{label}</dt><dd className="font-medium tabular-nums"><CountUp value={n} /></dd></div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-clay-soft" aria-hidden="true">
            <div className="sweep h-full rounded-full bg-clay transition-[width] duration-700 ease-soft" style={{ width: `${(n / max) * 100}%`, animationDelay: `${i * 90}ms` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}
