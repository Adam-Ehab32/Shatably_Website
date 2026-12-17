import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Button, Input, Loadable, PageHead, Panel, Segmented } from "@/components/ui";
import { api } from "@/lib/api";
import { date, dayInput, money } from "@/lib/format";
import { useAction, useFilters, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { statusMeta } from "@/lib/labels";

const DOT = { sage: "#8aa893", honey: "#e0b65c", mist: "#8fb0be", rose: "#cf8a81", sand: "#cfc5b7" };

export default function Overview() {
  const { t, lang } = useLang();
  const { filters, setFilter } = useFilters();
  const range = { from: filters.from, to: filters.to };
  const query = useQuery({ queryKey: ["admin", "stats", range], queryFn: () => api.admin.stats(range), placeholderData: keepPreviousData });
  useTitle(t("Overview", "نظرة عامة"));

  return (
    <div className="max-w-5xl">
      <PageHead title={t("Overview", "نظرة عامة")} />
      <div className="mb-8 flex flex-wrap items-end gap-4">
        <Input label={t("From", "من")} type="date" max={range.to ?? dayInput()} className="w-44" value={range.from ?? ""} onChange={(e) => setFilter("from", e.target.value)} />
        <Input label={t("To", "إلى")} type="date" min={range.from} className="w-44" value={range.to ?? ""} onChange={(e) => setFilter("to", e.target.value)} />
        {(range.from || range.to) && <Button variant="plain" onClick={() => { setFilter("from", ""); setFilter("to", ""); }}>{t("All time", "كل الفترات")}</Button>}
      </div>

      <Loadable query={query} rowClass="h-40">
        {(s) => (
          <div className={`space-y-6 transition-opacity duration-300 ${query.isPlaceholderData ? "opacity-50" : ""}`}>
            <section className="rounded-3xl bg-[#f3ddd0] p-6 sm:p-9">
              <p className="text-ink-2">{t("Platform revenue", "إيرادات المنصة")}</p>
              <p className="font-display text-[40px] leading-tight font-medium sm:text-[52px]">{money(s.finance.totalRevenue, lang)}</p>
              <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-4">
                {[
                  [t("Collected from clients", "المحصّل من العملاء"), s.finance.totalCollected],
                  [t("Paid to professionals", "المدفوع لمقدمي الخدمة"), s.finance.totalProviderPayouts],
                  [t("Revenue still due", "إيرادات لم تُحصّل"), s.finance.outstandingRevenue],
                  [t("Average contract", "متوسط قيمة العقد"), s.finance.averageContractValue],
                ].map(([label, value]) => <div key={label}><dt className="text-sm text-ink-2">{label}</dt><dd className="text-lg font-medium">{money(value, lang) ?? t("None yet", "لا يوجد بعد")}</dd></div>)}
              </dl>
            </section>

            <RevenueChart rows={s.finance.monthly} />

            <div className="grid gap-6 sm:grid-cols-2">
              <Breakdown title={t("Jobs", "المشاريع")} to="/posts" counts={s.posts.byStatus} />
              <Breakdown title={t("Offers", "العروض")} counts={s.applications.byStatus} note={s.applications.acceptanceRate !== null && t(`${Math.round(s.applications.acceptanceRate * 100)}% of decided offers were accepted`, `تم قبول ${Math.round(s.applications.acceptanceRate * 100)}% من العروض المحسومة`)} />
              <Breakdown title={t("Contracts", "العقود")} to="/contracts" counts={s.contracts.byStatus} />
              <Breakdown title={t("Payments", "المدفوعات")} to="/payments" kind="payment" counts={s.payments.byStatus} />
              <Panel>
                <h2 className="mb-4 text-lg"><Link to="/admin/users" viewTransition className="hover:text-clay">{t("People", "المستخدمون")}</Link></h2>
                <Counts rows={[[t("Clients", "العملاء"), s.users.byRole.client], [t("Professionals", "مقدمو الخدمة"), s.users.byRole.provider], [t("Admins", "المشرفون"), s.users.byRole.admin]]} />
              </Panel>
              <Panel>
                <h2 className="mb-4 text-lg">{t("Quality", "الجودة")}</h2>
                <Counts rows={[[t("Average review", "متوسط التقييم"), s.reviews.averageRating ?? t("None yet", "لا يوجد بعد")], [t("Reviews", "التقييمات"), s.reviews.count], [<Link key="docs" to="/admin/verification" viewTransition className="text-clay hover:underline">{t("Professionals to verify", "مقدمو خدمة للتوثيق")}</Link>, s.docs.pending]]} />
              </Panel>
            </div>
            <Exports range={range} />
          </div>
        )}
      </Loadable>
    </div>
  );
}

const Counts = ({ rows }) => (
  <dl className="space-y-2.5">{rows.map(([label, value, dot], i) => (
    <div key={i} className="flex items-center gap-3"><dt className="flex flex-1 items-center gap-3 text-ink-2">{dot && <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: dot }} />}{label}</dt><dd className="font-medium tabular-nums">{value}</dd></div>
  ))}</dl>
);

function Breakdown({ title, to, counts, kind, note }) {
  const { t } = useLang();
  return (
    <Panel>
      <h2 className="mb-4 text-lg">{to ? <Link to={to} viewTransition className="hover:text-clay">{title}</Link> : title}</h2>
      <Counts rows={Object.entries(counts).map(([status, n]) => { const { tone, label } = statusMeta(status, kind, t); return [label, n, DOT[tone]]; })} />
      {note && <p className="mt-4 text-sm text-ink-3">{note}</p>}
    </Panel>
  );
}

// Months without payments are missing from the API; put them back so the time axis is honest
function fillMonths(rows) {
  if (!rows.length) return [];
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  const out = [];
  let [y, m] = rows[0].month.split("-").map(Number);
  const end = rows.at(-1).month;
  for (let i = 0; i < 240; i++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    out.push(byMonth.get(key) ?? { month: key, completedPayments: 0, collected: "0", revenue: "0" });
    if (key === end) break;
    if (++m > 12) { m = 1; y++; }
  }
  return out.slice(-24);
}
function niceMax(value) {
  if (value <= 0) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 8, 10].map((k) => k * step).find((v) => v >= value);
}

function RevenueChart({ rows }) {
  const { t, lang } = useLang();
  const [view, setView] = useState("chart");
  const [active, setActive] = useState(null);
  const months = fillMonths(rows);
  const max = niceMax(Math.max(0, ...months.map((m) => Number(m.revenue))));
  const compact = (n) => new Intl.NumberFormat("en-US", { notation: max >= 10_000 ? "compact" : "standard" }).format(n);
  const monthName = (key, long) => date(`${key}-15`, lang, long ? { month: "long", year: "numeric" } : { month: "short" });

  return (
    <Panel>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-lg">{t("Revenue by month", "الإيرادات حسب الشهر")}</h2><p className="text-sm text-ink-3">{t("Platform fees from confirmed payments, EGP", "رسوم المنصة من الدفعات المؤكدة، بالجنيه")}</p></div>
        {months.length > 0 && <Segmented label={t("View as", "طريقة العرض")} value={view} onChange={setView} options={[["chart", t("Chart", "رسم")], ["table", t("Table", "جدول")]]} />}
      </div>
      {months.length === 0 ? (
        <p className="py-8 text-center text-ink-2">{t("No confirmed payments in this period.", "لا توجد دفعات مؤكدة في هذه الفترة.")}</p>
      ) : view === "table" ? (
        <div className="animate-fade overflow-x-auto">
          <table className="w-full text-start tabular-nums">
            <thead><tr className="text-sm text-ink-3">{[t("Month", "الشهر"), t("Payments", "الدفعات"), t("Collected", "المحصّل"), t("Revenue", "الإيرادات")].map((h) => <th key={h} className="py-2 pe-4 text-start font-normal">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line border-t border-line">{months.map((m) => <tr key={m.month}><th className="py-2.5 pe-4 text-start font-medium">{monthName(m.month, true)}</th><td className="pe-4">{m.completedPayments}</td><td className="pe-4 whitespace-nowrap">{money(m.collected, lang)}</td><td className="whitespace-nowrap">{money(m.revenue, lang)}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="animate-fade flex gap-3">
          <div className="flex h-52 flex-col justify-between text-end text-xs text-ink-3 tabular-nums" aria-hidden="true">{[4, 3, 2, 1, 0].map((i) => <span key={i} className="-my-2">{compact((max * i) / 4)}</span>)}</div>
          <div className="min-w-0 flex-1">
            <div className="relative h-52">
              {[0, 1, 2, 3, 4].map((i) => <span key={i} aria-hidden="true" className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${i * 25}%` }} />)}
              <ul className="absolute inset-0 flex">
                {months.map((m, i) => {
                  const height = (Number(m.revenue) / max) * 100;
                  const label = `${monthName(m.month, true)}: ${money(m.revenue, lang)}`;
                  return (
                    <li key={m.month} className="relative h-full min-w-0 flex-1">
                      <button type="button" aria-label={label} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex size-full cursor-default items-end justify-center rounded-lg px-px">
                        <span className={`w-full max-w-6 rounded-t-[4px] transition-[height,background-color] duration-700 ease-soft ${active === i ? "bg-[#c07a5a]" : "bg-clay"}`} style={{ height: `${height}%` }} />
                      </button>
                      {i === months.length - 1 && active === null && height > 0 && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 mb-1 flex justify-center text-xs font-medium whitespace-nowrap" style={{ bottom: `min(${height}%, 100% - 4px)` }}>{compact(Number(m.revenue))}</span>}
                      {active === i && (
                        <div role="tooltip" className={`pointer-events-none absolute bottom-full z-10 mb-1 w-max animate-fade rounded-2xl bg-ink px-4 py-2.5 text-sm text-plaster ${months.length < 3 ? "start-1/2 -translate-x-1/2 rtl:translate-x-1/2" : i < months.length / 2 ? "start-0" : "end-0"}`}>
                          <p className="font-medium">{money(m.revenue, lang)}</p>
                          <p className="opacity-80">{monthName(m.month, true)}</p>
                          <p className="opacity-80">{t(`${m.completedPayments} payments, ${money(m.collected, lang)} collected`, `${m.completedPayments} دفعات، المحصّل ${money(m.collected, lang)}`)}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-2 flex text-center text-xs text-ink-3" aria-hidden="true">{months.map((m, i) => <span key={m.month} className="min-w-0 flex-1 whitespace-nowrap">{months.length <= 12 || i % 3 === 0 ? monthName(m.month) : ""}</span>)}</div>
          </div>
        </div>
      )}
    </Panel>
  );
}

function Exports({ range }) {
  const { t } = useLang();
  const download = useAction(async (type) => {
    const url = URL.createObjectURL(await api.admin.reportCsv(type, range));
    const link = Object.assign(document.createElement("a"), { href: url, download: `shatably-${[type, range.from, range.to].filter(Boolean).join("-")}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  return (
    <Panel className="flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="text-lg">{t("Export data", "تصدير البيانات")}</h2><p className="text-sm text-ink-2">{t("CSV files for the dates above. They contain personal details.", "ملفات CSV للفترة المحددة أعلاه. تحتوي على بيانات شخصية.")}</p></div>
      <div className="flex flex-wrap gap-2">
        {[["users", t("Users", "المستخدمون")], ["posts", t("Jobs", "المشاريع")], ["contracts", t("Contracts", "العقود")], ["payments", t("Payments", "المدفوعات")]].map(([type, label]) => <Button key={type} size="sm" variant="quiet" busy={download.isPending && download.variables === type} onClick={() => download.mutate(type)}><Download size={15} />{label}</Button>)}
      </div>
    </Panel>
  );
}
