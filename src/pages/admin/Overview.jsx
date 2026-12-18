import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Banknote, BriefcaseBusiness, CalendarDays, Download, Handshake, HandCoins, ReceiptText, RefreshCw, ShieldCheck } from "lucide-react";
import { BlockChart, Bars, CountUp, Delta, Funnel, SplitBar, STATE, TickStrip } from "@/components/charts";
import { BlockChartSkeleton, LatestPaymentsSkeleton, OverviewSkeleton } from "@/components/skeletons";
import { Button, Input, Loadable, Panel, Rating, Segmented, Status } from "@/components/ui";
import { api } from "@/lib/api";
import { ago, date, dayInput, money } from "@/lib/format";
import { keepWhilePaging, useAction, useFilters, usePopover, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { statusMeta } from "@/lib/labels";

const LIVE = { refetchInterval: 60_000 };

/* ── Periods ─────────────────────────────────────────── */

const shiftDays = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
const yearBack = (day) => `${day.slice(0, 4) - 1}${day.slice(4).replace("-02-29", "-02-28")}`;
// First day of the month n months before the given day's month
const monthStart = (day, n) => {
  const index = day.slice(0, 4) * 12 + (day.slice(5, 7) - 1) - n;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}-01`;
};

// The chosen period, and the one before it to compare with (none for all time or an open-ended range)
function readPeriod({ period = "12m", from, to }, t) {
  const today = dayInput();
  if (from || to) {
    const days = from && (Date.parse(to ?? today) - Date.parse(from)) / 864e5 + 1;
    return { key: "custom", range: { from, to }, before: from && { from: shiftDays(from, -days), to: shiftDays(from, -1) }, versus: t("vs the same length before", "مقارنة بالمدة السابقة") };
  }
  if (period === "30" || period === "90") {
    const n = Number(period);
    return { key: period, range: { from: dayInput(1 - n) }, before: { from: dayInput(1 - 2 * n), to: dayInput(-n) }, versus: t(`vs previous ${n} days`, `مقارنة بآخر ${n} يومًا قبلها`) };
  }
  if (period === "all") return { key: "all", range: {} };
  const start = monthStart(today, 11);
  return { key: "12m", range: { from: start }, before: { from: yearBack(start), to: yearBack(today) }, versus: t("vs a year earlier", "مقارنة بالعام السابق") };
}

// Months without payments are missing from the API; put them back so the time axis is honest
function fillMonths(rows, first, last) {
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  const out = [];
  for (let key = [first, rows[0]?.month ?? first].sort()[0]; key <= last; key = monthStart(`${key}-01`, -1).slice(0, 7))
    out.push(byMonth.get(key) ?? { month: key, completedPayments: 0, collected: "0", revenue: "0" });
  return out.slice(-24);
}

const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);

// The chart always shows at least a year of months, with the chosen period in the stronger colour
function chartFor({ key, range }) {
  const last = (range.to ?? dayInput()).slice(0, 7);
  const yearAgo = monthStart(`${last}-01`, 11);
  const chartRange = key === "all" ? {} : { from: range.from && range.from < yearAgo ? monthStart(range.from, 0) : yearAgo, to: range.to };
  return { last, yearAgo, chartRange };
}

const statsQuery = (r) => ({ queryKey: ["overview", "stats", r], queryFn: () => api.admin.stats(r) });
const PRESETS = ["30", "90", "12m", "all"];

// Everything one period needs: its figures, the period before it to compare with, and the chart's months
function periodQueries(period) {
  return [statsQuery(period.range), ...(period.before ? [statsQuery(period.before)] : []), statsQuery(chartFor(period).chartRange)];
}

/* ── Page ────────────────────────────────────────────── */

export default function Overview() {
  const { t, lang } = useLang();
  const { filters } = useFilters();
  const { key, range, before, versus } = readPeriod(filters, t);
  const stats = (r) => ({ ...statsQuery(r), placeholderData: keepWhilePaging(["overview", "stats", r]), ...LIVE });
  const { last, yearAgo, chartRange } = chartFor({ key, range });
  // Every preset period loads in the background, so switching between them is instant
  usePrefetch(PRESETS.flatMap((period) => periodQueries(readPeriod({ period }, t))));

  const now = useQuery(stats(range));
  const prev = useQuery({ ...stats(before), enabled: Boolean(before) });
  const trend = useQuery(stats(chartRange));
  useTitle(t("Overview", "نظرة عامة"));

  return (
    <div>
      <Toolbar period={key} range={range} updatedAt={now.dataUpdatedAt} fetching={now.isFetching} />
      <Loadable query={now} skeleton={<OverviewSkeleton />}>
        {(s) => {
          const was = before && !prev.isPlaceholderData ? prev.data : undefined;
          const label = (status, kind) => statusMeta(status, kind, t).label;
          const parts = (counts, kind, colors) => colors.map(([status, color]) => ({ label: label(status, kind), value: counts[status], color: STATE[color] }));
          const rate = s.applications.acceptanceRate;
          const jobs = s.posts.byStatus;
          const hired = jobs.IN_PROGRESS + jobs.COMPLETED;
          const cash = (n) => money(Math.round(n), lang);
          const cards = [
            { icon: HandCoins, tint: "bg-clay-soft text-clay-deep", label: t("Platform revenue", "إيرادات المنصة"), value: Number(s.finance.totalRevenue), before: was && Number(was.finance.totalRevenue), format: cash },
            { icon: Banknote, tint: "bg-sage-soft text-sage-ink", label: t("Collected from clients", "المحصّل من العملاء"), value: Number(s.finance.totalCollected), before: was && Number(was.finance.totalCollected), format: cash },
            { icon: BriefcaseBusiness, tint: "bg-mist-soft text-mist-ink", label: t("Jobs posted", "مشاريع منشورة"), value: sum(jobs), before: was && sum(was.posts.byStatus) },
            { icon: Handshake, tint: "bg-honey-soft text-honey-ink", label: t("Offers accepted", "العروض المقبولة"), value: rate === null ? null : rate * 100, before: was && was.applications.acceptanceRate !== null ? was.applications.acceptanceRate * 100 : null, points: true, format: (n) => `${Math.round(n)}%` },
          ];
          return (
            <div className={`space-y-5 transition-opacity duration-300 ${now.isPlaceholderData ? "opacity-60" : ""}`}>
              <Waiting docs={s.docs.pending} />

              <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(({ icon: Icon, tint, label: name, value, before: then, points, format }) => (
                  <section key={name} className="rounded-3xl bg-paper p-5 ring-1 ring-line transition duration-300 ease-soft hover:-translate-y-0.5 hover:shadow-lg hover:shadow-shade/5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`grid size-9 place-items-center rounded-xl ${tint}`}><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span>
                      {was && <Delta now={value} before={then} points={points} />}
                    </div>
                    <h2 className="mt-4 font-sans text-sm font-normal text-ink-2">{name}</h2>
                    <p className="font-display text-2xl font-medium whitespace-nowrap">{value === null ? t("None yet", "لا يوجد بعد") : <CountUp value={value} format={format} />}</p>
                    {was && <p className="mt-1 text-xs text-ink-3">{versus}</p>}
                  </section>
                ))}
              </div>

              <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
                <Panel className="flex min-w-0 animate-rise flex-col justify-between [animation-delay:120ms]">
                  <Loadable query={trend} skeleton={<BlockChartSkeleton />}>
                    {(year) => (
                      <BlockChart
                        months={fillMonths(year.finance.monthly, (chartRange.from ?? yearAgo).slice(0, 7), last)}
                        inRange={(m) => !range.from || m >= range.from.slice(0, 7)}
                      />
                    )}
                  </Loadable>
                  <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
                    {[
                      [t("Paid to professionals", "المدفوع لمقدمي الخدمة"), s.finance.totalProviderPayouts],
                      [t("Revenue still due", "إيرادات لم تُحصّل"), s.finance.outstandingRevenue],
                      [t("Average contract", "متوسط قيمة العقد"), s.finance.averageContractValue],
                      [t("Revenue per month", "الإيراد الشهري"), s.finance.averageRevenuePerMonth],
                      [t("Revenue per contract", "الإيراد لكل عقد"), s.finance.averageRevenuePerContract],
                      [t("Revenue per paid stage", "الإيراد لكل مرحلة مدفوعة"), s.finance.averageRevenuePerMilestone],
                    ].map(([name, value]) => <div key={name}><dt className="text-sm text-ink-3">{name}</dt><dd className="font-medium">{value === null ? t("None yet", "لا يوجد بعد") : <CountUp value={Number(value)} format={cash} />}</dd></div>)}
                  </dl>
                </Panel>

                <Panel className="flex min-w-0 animate-rise flex-col [animation-delay:180ms]">
                  <h2 className="text-lg">{t("From post to finished", "من النشر إلى الانتهاء")}</h2>
                  <p className="mb-6 text-sm text-ink-3">{t("Where the jobs posted in this period are now", "أين وصلت المشاريع المنشورة في هذه الفترة")}</p>
                  <Funnel steps={[[t("Posted", "نُشر"), sum(jobs)], [t("Work started", "بدأ العمل"), hired], [t("Finished", "انتهى"), jobs.COMPLETED]]} />
                </Panel>
              </div>

              <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr]">
                <Panel className="flex min-w-0 animate-rise flex-col [animation-delay:240ms]">
                  <h2 className="mb-5 text-lg">{t("Payments", "المدفوعات")}</h2>
                  <TickStrip parts={parts(s.payments.byStatus, "payment", [["COMPLETED", "done"], ["PENDING_VERIFICATION", "moving"], ["UNPAID", "waiting"], ["REJECTED", "stopped"]])} />
                </Panel>
                <Panel className="min-w-0 animate-rise [animation-delay:300ms] lg:max-xl:order-last lg:max-xl:col-span-2">
                  <h2 className="mb-5 text-lg">{t("How things stand", "الوضع الحالي")}</h2>
                  <div className="divide-y divide-line">
                    <SplitBar title={t("Jobs", "المشاريع")} total={sum(jobs)} parts={parts(jobs, "post", [["COMPLETED", "done"], ["IN_PROGRESS", "moving"], ["OPEN", "waiting"], ["BANNED", "stopped"], ["CANCELLED", "gone"]])} />
                    <SplitBar title={t("Offers", "العروض")} total={sum(s.applications.byStatus)} parts={parts(s.applications.byStatus, undefined, [["ACCEPTED", "done"], ["PENDING", "waiting"], ["REJECTED", "stopped"], ["WITHDRAWN", "gone"]])} />
                    <SplitBar title={t("Contracts", "العقود")} total={sum(s.contracts.byStatus)} parts={parts(s.contracts.byStatus, undefined, [["COMPLETED", "done"], ["ACTIVE", "moving"], ["TERMINATED", "stopped"]])} />
                  </div>
                </Panel>
                <Panel className="flex min-w-0 animate-rise flex-col justify-between gap-6 [animation-delay:360ms]">
                  <div>
                    <h2 className="mb-5 text-lg">{t("New people", "المستخدمون الجدد")}</h2>
                    <Bars rows={[[t("Clients", "العملاء"), s.users.byRole.client], [t("Professionals", "مقدمو الخدمة"), s.users.byRole.provider], [t("Admins", "المشرفون"), s.users.byRole.admin]]} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-line pt-5">
                    <Link to="/admin/reviews" viewTransition className="text-ink-2 hover:text-clay">{t(`Reviews: ${s.reviews.count}`, `التقييمات: ${s.reviews.count}`)}</Link>
                    <Rating value={s.reviews.averageRating} />
                  </div>
                </Panel>
              </div>

              <LatestPayments />
            </div>
          );
        }}
      </Loadable>
    </div>
  );
}

/* ── Top row: freshness, period, export ──────────────── */

const panelClass = "absolute end-0 top-full max-sm:start-0 max-sm:end-auto z-20 mt-2 animate-rise rounded-2xl bg-paper p-2 shadow-xl ring-1 shadow-shade/10 ring-line";

function Toolbar({ period, range, updatedAt, fetching }) {
  const { t } = useLang();
  const { setFilters } = useFilters();
  return (
    <header className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-4">
      <h1 className="me-auto text-[26px] sm:text-[30px]">{t("Overview", "نظرة عامة")}</h1>
      <Freshness updatedAt={updatedAt} fetching={fetching} />
      <Segmented
        label={t("Period", "الفترة")}
        value={period}
        onChange={(next) => setFilters(next === "12m" ? {} : { period: next })}
        options={[["30", t("30 days", "30 يومًا")], ["90", t("90 days", "90 يومًا")], ["12m", t("12 months", "12 شهرًا")], ["all", t("All time", "الكل")]]}
      />
      <div className="relative flex gap-3">
        <Dates range={period === "custom" ? range : {}} on={period === "custom"} onChange={setFilters} />
        <Exports range={range} />
      </div>
    </header>
  );
}

function Freshness({ updatedAt, fetching }) {
  const { t, lang } = useLang();
  const client = useQueryClient();
  const [, tick] = useState(0);
  const [spinning, setSpinning] = useState(false);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 15_000);
    return () => clearInterval(id);
  }, []);
  // Fast answers still get one full turn, so the refresh is visible
  useEffect(() => {
    if (fetching) return setSpinning(true);
    const id = setTimeout(() => setSpinning(false), 800);
    return () => clearTimeout(id);
  }, [fetching]);
  return (
    <button type="button" title={t("Refresh now", "تحديث الآن")} onClick={() => client.invalidateQueries({ queryKey: ["overview"] })} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-ink-2 transition duration-300 hover:bg-sand hover:text-ink">
      <RefreshCw size={15} strokeWidth={1.8} className={spinning ? "animate-spin text-clay [animation-duration:0.8s]" : ""} aria-hidden="true" />
      {spinning || !updatedAt ? t("Refreshing", "جارٍ التحديث") : t(`Updated ${ago(updatedAt, lang)}`, `آخر تحديث: ${ago(updatedAt, lang)}`)}
    </button>
  );
}

function Dates({ range, on, onChange }) {
  const { t, lang } = useLang();
  const { open, setOpen, box, trigger } = usePopover();
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const next = Object.fromEntries(new FormData(e.currentTarget));
    if (next.from && next.to && next.from > next.to) return setError(t("This is after the end date", "هذا التاريخ بعد تاريخ النهاية"));
    setError("");
    onChange(next);
    setOpen(false);
  };
  const text = on ? [range.from, range.to].map((d, i) => (d ? date(d, lang, { day: "numeric", month: "short", ...(d.slice(0, 4) !== dayInput().slice(0, 4) && { year: "numeric" }) }) : i ? t("today", "اليوم") : t("start", "البداية"))).join(" – ") : t("Dates", "تواريخ");
  return (
    <div {...box} className="sm:relative">
      <button {...trigger} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 transition duration-300 ring-inset ${on ? "bg-clay-soft text-clay-deep ring-transparent" : "bg-paper ring-line hover:bg-sand"}`}>
        <CalendarDays size={16} strokeWidth={1.7} aria-hidden="true" />{text}
      </button>
      {open && (
        <form onSubmit={submit} className={`${panelClass} grid w-72 gap-4 !p-5`}>
          <Input label={t("From", "من")} name="from" type="date" min="2020-01-01" max={dayInput()} defaultValue={range.from} error={error} />
          <Input label={t("To", "إلى")} name="to" type="date" min="2020-01-01" max={dayInput()} defaultValue={range.to} />
          <Button type="submit" size="sm">{t("Show", "عرض")}</Button>
        </form>
      )}
    </div>
  );
}

function Exports({ range }) {
  const { t } = useLang();
  const { open, setOpen, box, trigger } = usePopover();
  const download = useAction(async (type) => {
    const url = URL.createObjectURL(await api.admin.reportCsv(type, range));
    const link = Object.assign(document.createElement("a"), { href: url, download: `shatably-${[type, range.from, range.to].filter(Boolean).join("-")}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, { onSuccess: () => setOpen(false) });
  return (
    <div {...box} className="sm:relative">
      <button {...trigger} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-4 text-sm font-medium ring-1 ring-line transition duration-300 ring-inset hover:bg-sand">
        <Download size={16} strokeWidth={1.7} aria-hidden="true" />{t("Export", "تصدير")}
      </button>
      {open && (
        <div className={`${panelClass} w-60`}>
          <p className="px-3 pt-1.5 pb-2 text-xs text-ink-3">{t("CSV for the period above. Contains personal details.", "ملف CSV للفترة المحددة. يحتوي على بيانات شخصية.")}</p>
          {[["users", t("Users", "المستخدمون")], ["posts", t("Jobs", "المشاريع")], ["contracts", t("Contracts", "العقود")], ["payments", t("Payments", "المدفوعات")], ["trades", t("Trade demand", "الطلب حسب الحرفة")], ["provider-performance", t("Professional performance", "أداء مقدمي الخدمة")]].map(([type, label]) => (
            <Button key={type} size="sm" variant="plain" className="w-full !justify-start !rounded-xl !px-3" busy={download.isPending && download.variables === type} onClick={() => download.mutate(type)}>{label}</Button>
          ))}
          <Link to={{ pathname: "/admin/reports", search: new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString() }} viewTransition className="mt-1 flex min-h-10 items-center justify-between gap-2 rounded-xl border-t border-line px-3 pt-1 text-sm text-clay hover:underline">
            {t("Open detailed reports", "فتح التقارير التفصيلية")}<ArrowRight size={15} className="rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

/* ── What needs an admin, and what just happened ─────── */

function Waiting({ docs }) {
  const { t } = useLang();
  const { data } = useQuery({ queryKey: ["overview", "receipts"], queryFn: () => api.payments.list({ status: "PENDING_VERIFICATION", limit: 1 }), ...LIVE });
  const receipts = data?.meta.total ?? 0;
  const items = [
    [docs, "/admin/verification", ShieldCheck, t("Professionals to verify", "مقدمو خدمة بانتظار التوثيق")],
    [receipts, "/payments?status=PENDING_VERIFICATION", ReceiptText, t("Receipts to check", "إيصالات بانتظار المراجعة")],
  ].filter(([n]) => n > 0);
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {items.map(([n, to, Icon, label]) => (
        <Link key={to} to={to} viewTransition className="group inline-flex min-h-11 animate-fade items-center gap-2.5 rounded-full bg-honey-soft ps-4 pe-5 text-sm text-honey-ink transition duration-300 hover:bg-honey-deep">
          <Icon size={17} strokeWidth={1.7} aria-hidden="true" />{label}<span className="font-medium">{n}</span>
          <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

function LatestPayments() {
  const { t, lang } = useLang();
  const query = useQuery({ queryKey: ["overview", "latest"], queryFn: () => api.payments.list({ limit: 6 }), ...LIVE });
  return (
    <Panel className="animate-rise !p-0 [animation-delay:420ms]">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-7">
        <h2 className="text-lg">{t("Latest payments", "أحدث المدفوعات")}</h2>
        <Link to="/payments" viewTransition className="text-sm text-clay hover:underline">{t("See all", "عرض الكل")}</Link>
      </div>
      <div className="px-5 pb-5 sm:px-7">
        <Loadable query={query} skeleton={<LatestPaymentsSkeleton />} empty={<p className="py-6 text-center text-ink-2">{t("A payment appears when a stage is approved.", "تظهر الدفعة عند اعتماد إحدى المراحل.")}</p>}>
          {({ items }) => (
            <table className="w-full text-start">
              <thead>
                <tr className="text-sm text-ink-3 max-sm:sr-only">
                  {[t("Stage", "المرحلة"), t("Job", "المشروع"), t("Due since", "مستحقة منذ"), t("Amount", "المبلغ"), t("Status", "الحالة")].map((h, i) => <th key={h} className={`pb-3 pe-4 text-start font-normal last:pe-0 ${{ 1: "max-md:hidden", 2: "max-md:hidden", 4: "max-sm:hidden" }[i] ?? ""}`}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {items.map((p) => (
                  <tr key={p.p_id} className="transition-colors duration-300 hover:bg-sand/50">
                    <th className="w-full max-w-0 py-3.5 pe-4 text-start font-medium sm:w-[34%]"><Link to={`/contracts/${p.contract_id}`} viewTransition className="block hover:text-clay"><span className="block truncate" dir="auto">{p.milestone.title}</span></Link><span className="mt-1 block sm:hidden"><Status value={p.status} kind="payment" /></span></th>
                    <td className="max-w-0 pe-4 text-ink-2 max-md:hidden md:w-[28%]"><span className="block truncate" dir="auto">{p.post.title}</span></td>
                    <td className="pe-4 whitespace-nowrap text-ink-2 max-md:hidden">{date(p.created_at, lang)}</td>
                    <td className="whitespace-nowrap tabular-nums sm:pe-4">{money(p.total_amount, lang)}</td>
                    <td className="max-sm:hidden"><Status value={p.status} kind="payment" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Loadable>
      </div>
    </Panel>
  );
}
