import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, Download } from "lucide-react";
import { Bars } from "@/components/charts";
import { ReportsSkeleton } from "@/components/skeletons";
import { Button, Empty, Input, Loadable, PageHead, Panel, Rating, Segmented, Trade } from "@/components/ui";
import { api } from "@/lib/api";
import { dayInput, money } from "@/lib/format";
import { keepWhilePaging, useAction, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { cityLabel, tradeLabel } from "@/lib/labels";

// Both reports are PostgreSQL functions on the backend (get_trade_report and
// get_provider_performance_report). The database groups, counts and sorts; this page only shows them.

const pct = (value) => (value === null || value === undefined ? null : `${Number(value).toFixed(Number(value) % 1 ? 1 : 0)}%`);
const count = (value) => new Intl.NumberFormat("en-US").format(value);

function reportsFor(t, lang) {
  const cash = (v) => money(v, lang);
  return {
    trades: {
      label: t("Trade demand", "الطلب حسب الحرفة"),
      intro: t("Jobs, offers and contracts for each trade, with the budgets clients set and the prices professionals bid.", "المشاريع والعروض والعقود لكل حرفة، مع الميزانيات التي يحددها العملاء والأسعار التي يعرضها مقدمو الخدمة."),
      defaultSort: ["total_posts", "desc"],
      columns: [
        { key: "trade", label: t("Trade", "الحرفة"), text: true, render: (r) => <Trade code={r.trade} /> },
        { key: "total_posts", label: t("Jobs", "المشاريع"), render: (r) => count(r.total_posts) },
        { key: "total_applications", label: t("Offers", "العروض"), render: (r) => count(r.total_applications) },
        { key: "total_contracts", label: t("Contracts", "العقود"), render: (r) => count(r.total_contracts) },
        { key: "min_budget", label: t("Lowest budget", "أقل ميزانية"), render: (r) => cash(r.min_budget) },
        { key: "max_budget", label: t("Highest budget", "أعلى ميزانية"), render: (r) => cash(r.max_budget) },
        { key: "avg_bid", label: t("Average offer", "متوسط العرض"), render: (r) => cash(r.avg_bid) },
      ],
      chart: (rows) => ({
        title: t("Jobs posted per trade", "المشاريع المنشورة لكل حرفة"),
        rows: [...rows].sort((a, b) => b.total_posts - a.total_posts).slice(0, 6).map((r) => [tradeLabel(r.trade, t), r.total_posts]),
      }),
    },
    "provider-performance": {
      label: t("Professional performance", "أداء مقدمي الخدمة"),
      intro: t("How often each professional's offers are accepted, how many of their contracts finish, and what they charge.", "كم مرة تُقبل عروض كل مقدم خدمة، وكم من عقوده تكتمل، وما الأسعار التي يطلبها."),
      defaultSort: ["accepted_applications", "desc"],
      columns: [
        { key: "provider_name", label: t("Professional", "مقدم الخدمة"), text: true, render: (r) => <span className="font-medium" dir="auto">{r.provider_name}</span> },
        { key: "city", label: t("City", "المحافظة"), text: true, render: (r) => (r.city ? cityLabel(r.city, t) : null) },
        { key: "avg_rating", label: t("Rating", "التقييم"), render: (r) => <Rating value={r.avg_rating} empty="—" /> },
        { key: "total_applications", label: t("Offers made", "العروض المقدمة"), render: (r) => count(r.total_applications) },
        { key: "accepted_applications", label: t("Accepted", "المقبولة"), render: (r) => count(r.accepted_applications) },
        { key: "win_rate_pct", label: t("Win rate", "نسبة القبول"), render: (r) => pct(r.win_rate_pct) },
        { key: "completion_rate_pct", label: t("Contracts finished", "العقود المكتملة"), render: (r) => pct(r.completion_rate_pct) },
        { key: "avg_accepted_bid", label: t("Average accepted offer", "متوسط العرض المقبول"), render: (r) => cash(r.avg_accepted_bid) },
      ],
      chart: (rows) => ({
        title: t("Most accepted offers", "الأكثر قبولًا للعروض"),
        rows: [...rows].sort((a, b) => b.accepted_applications - a.accepted_applications).slice(0, 6).map((r) => [r.provider_name, r.accepted_applications]),
      }),
    },
  };
}

// Period presets, as dates the API understands
function rangeFor({ period = "all", from, to }) {
  if (from || to) return { key: "custom", range: { from, to } };
  if (period === "30" || period === "90") return { key: period, range: { from: dayInput(1 - Number(period)) } };
  if (period === "12m") return { key: period, range: { from: dayInput(-364) } };
  return { key: "all", range: {} };
}

export default function Reports() {
  const { t, lang } = useLang();
  const { filters, setFilter, setFilters } = useFilters();
  const reports = reportsFor(t, lang);
  const type = reports[filters.report] ? filters.report : "trades";
  const report = reports[type];
  const { key, range } = rangeFor(filters);
  const [sortBy, order] = filters.sortBy && report.columns.some((c) => c.key === filters.sortBy) ? [filters.sortBy, filters.order === "asc" ? "asc" : "desc"] : report.defaultSort;
  const params = { ...range, sortBy, order };
  // Re-sorting shows the same rows, so they stay up meanwhile; a new report or period starts fresh
  const query = useQuery({ queryKey: ["reports", type, params], queryFn: () => api.admin.report(type, params), placeholderData: keepWhilePaging(["reports", type, params], ["sortBy", "order"]) });
  // Both reports for every preset period load in the background, so switching either is instant.
  // This report keeps its current sort when the period changes; the other opens on its default sort.
  usePrefetch(Object.entries(reports).flatMap(([other, r]) => {
    const [otherSort, otherOrder] = other === type ? [sortBy, order] : r.defaultSort;
    // The presets, plus the dates picked now (a custom range), so switching report keeps up there too
    return [...["30", "90", "12m", "all"].map((period) => rangeFor({ period }).range), range].map((dates) => {
      const next = { ...dates, sortBy: otherSort, order: otherOrder };
      return { queryKey: ["reports", other, next], queryFn: () => api.admin.report(other, next) };
    });
  }));
  useTitle(t("Reports", "التقارير"));

  const keep = (next) => setFilters({ report: filters.report, period: filters.period, from: filters.from, to: filters.to, sortBy: filters.sortBy, order: filters.order, ...next });
  const sortOn = (column) => {
    // Text reads best A→Z first, numbers biggest first
    const first = column.text ? "asc" : "desc";
    const next = sortBy === column.key ? (order === "asc" ? "desc" : "asc") : first;
    keep({ sortBy: column.key, order: next });
  };

  const download = useAction(async () => {
    const url = URL.createObjectURL(await api.admin.reportCsv(type, params));
    const link = Object.assign(document.createElement("a"), { href: url, download: `shatably-${[type, range.from, range.to].filter(Boolean).join("-")}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  return (
    <div className="max-w-6xl">
      <PageHead
        title={t("Reports", "التقارير")}
        intro={report.intro}
        action={<Button variant="soft" busy={download.isPending} onClick={() => download.mutate()}><Download size={17} />{t("Download CSV", "تنزيل CSV")}</Button>}
      />

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <Segmented label={t("Report", "التقرير")} value={type} onChange={(next) => setFilters({ report: next === "trades" ? "" : next, period: filters.period, from: filters.from, to: filters.to })} options={Object.entries(reports).map(([k, r]) => [k, r.label])} />
        <Segmented
          label={t("Period", "الفترة")}
          className="ms-auto"
          value={key}
          onChange={(next) => keep({ period: next === "all" ? "" : next, from: "", to: "" })}
          options={[["30", t("30 days", "30 يومًا")], ["90", t("90 days", "90 يومًا")], ["12m", t("12 months", "12 شهرًا")], ["all", t("All time", "الكل")]]}
        />
        <div className="flex gap-2">
          <Input label={t("From", "من")} type="date" min="2020-01-01" max={range.to ?? dayInput()} value={key === "custom" ? range.from ?? "" : ""} onChange={(e) => keep({ period: "", from: e.target.value })} className="w-40" />
          <Input label={t("To", "إلى")} type="date" min={range.from ?? "2020-01-01"} max={dayInput()} value={key === "custom" ? range.to ?? "" : ""} onChange={(e) => keep({ period: "", to: e.target.value })} className="w-40" />
        </div>
      </div>

      <Loadable query={query} skeleton={<ReportsSkeleton type={type} columns={report.columns.length} />} isEmpty={(d) => d.rows.length === 0} empty={<Empty title={t("Nothing in this period", "لا توجد بيانات في هذه الفترة")}>{t("Try a longer period.", "جرّب فترة أطول.")}</Empty>}>
        {(data) => {
          const chart = report.chart(data.rows);
          return (
            <div className={`space-y-5 transition-opacity duration-300 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
              <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
                <Panel className="animate-rise">
                  <h2 className="mb-5 text-lg">{chart.title}</h2>
                  <Bars rows={chart.rows} />
                </Panel>
                <Panel className="animate-rise [animation-delay:80ms]">
                  <h2 className="mb-5 text-lg">{t("In numbers", "بالأرقام")}</h2>
                  <Summary type={type} rows={data.rows} />
                </Panel>
              </div>

              <Panel className="animate-rise !p-0 [animation-delay:160ms]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-start">
                    <thead>
                      <tr className="border-b border-line text-sm text-ink-3">
                        {report.columns.map((c) => {
                          const active = sortBy === c.key;
                          const Icon = !active ? ArrowUpDown : order === "asc" ? ArrowUp : ArrowDown;
                          return (
                            <th key={c.key} scope="col" aria-sort={active ? (order === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-start font-normal first:ps-5 last:pe-5 sm:first:ps-7 sm:last:pe-7">
                              <button type="button" onClick={() => sortOn(c)} className={`inline-flex items-center gap-1.5 rounded-full py-1 whitespace-nowrap transition-colors hover:text-ink ${active ? "font-medium text-ink" : ""}`}>
                                {c.label}<Icon size={14} strokeWidth={1.8} className={active ? "text-clay" : "opacity-50"} aria-hidden="true" />
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.rows.map((row, i) => (
                        <tr key={`${row.trade ?? row.provider_name}-${i}`} className="transition-colors duration-300 hover:bg-sand/50">
                          {report.columns.map((c) => (
                            <td key={c.key} className="px-4 py-3.5 whitespace-nowrap tabular-nums first:ps-5 last:pe-5 sm:first:ps-7 sm:last:pe-7">{c.render(row) ?? <span className="text-ink-3">—</span>}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          );
        }}
      </Loadable>
    </div>
  );
}

// A few totals worked out from the rows the database returned
function Summary({ type, rows }) {
  const { t, lang } = useLang();
  const total = (field) => rows.reduce((sum, r) => sum + (r[field] ?? 0), 0);
  const average = (field) => {
    const values = rows.map((r) => r[field]).filter((v) => v !== null && v !== undefined).map(Number);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  };
  const items =
    type === "trades"
      ? [
          [t("Trades with jobs", "حرف عليها مشاريع"), count(rows.length)],
          [t("Offers per job", "عروض لكل مشروع"), total("total_posts") ? (total("total_applications") / total("total_posts")).toFixed(1) : null],
          [t("Jobs that became contracts", "مشاريع تحولت لعقود"), total("total_posts") ? pct((total("total_contracts") / total("total_posts")) * 100) : null],
          [t("Highest budget", "أعلى ميزانية"), money(Math.max(0, ...rows.map((r) => Number(r.max_budget ?? 0))) || null, lang)],
        ]
      : [
          [t("Professionals who made offers", "مقدمو خدمة قدّموا عروضًا"), count(rows.length)],
          [t("Offers made", "العروض المقدمة"), count(total("total_applications"))],
          [t("Overall win rate", "نسبة القبول الإجمالية"), total("total_applications") ? pct((total("accepted_applications") / total("total_applications")) * 100) : null],
          [t("Average finish rate", "متوسط نسبة الإكمال"), pct(average("completion_rate_pct"))],
        ];
  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-ink-3">{label}</dt>
          <dd className="font-display text-2xl font-medium">{value ?? <span className="text-base text-ink-3">{t("None yet", "لا يوجد بعد")}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
