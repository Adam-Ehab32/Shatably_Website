import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button, ConfirmDialog, Empty, Loadable, PageHead, Pager, Status } from "@/components/ui";
import { PhotoViewer } from "@/components/photos";
import { Rows } from "@/components/records";
import { PaymentsListSkeleton } from "@/components/skeletons";
import { api, protectedFiles } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, money } from "@/lib/format";
import { keepWhilePaging, tabQueries, useAction, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { PayDialog } from "./Contracts";
import { StatusFilter } from "./Offers";

const STATUSES = ["UNPAID", "PENDING_VERIFICATION", "COMPLETED", "REJECTED"];

export default function Payments() {
  const { user } = useAuth();
  const { t, lang } = useLang();
  const { filters, setFilter } = useFilters();
  const [receipt, setReceipt] = useState(null);
  const [paying, setPaying] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const isProvider = user.role === "provider";
  const query = useQuery({ queryKey: ["payments", filters], queryFn: () => api.payments.list(filters), placeholderData: keepWhilePaging(["payments", filters]) });
  usePrefetch(tabQueries("payments", api.payments.list, filters, ["", ...STATUSES]));
  const viewProof = useAction(
    async (p) => [{ id: p.p_id, url: (await protectedFiles([`/payments/${p.p_id}/verification`]))[0], alt: t(`Receipt for ${p.milestone.title}`, `إيصال ${p.milestone.title}`) }],
    { onSuccess: setReceipt }
  );
  const decide = useAction(({ id, status, reason }) => api.payments.setStatus(id, status, reason), { success: t("Payment updated", "تم تحديث الدفعة"), onSuccess: () => setConfirm(null) });
  useTitle(t("Payments", "المدفوعات"));

  const ask = (p, status) =>
    setConfirm(
      status === "COMPLETED"
        ? { title: t("Confirm this payment?", "تأكيد هذه الدفعة؟"), body: t(`${money(p.total_amount, lang)} was received for "${p.milestone.title}". This can't be undone.`, `تم استلام ${money(p.total_amount, lang)} عن "${p.milestone.title}". لا يمكن التراجع عن ذلك.`), action: t("Confirm payment", "تأكيد الدفعة"), run: () => decide.mutate({ id: p.p_id, status }) }
        : { title: t("Reject this receipt?", "رفض هذا الإيصال؟"), body: t("The client will be asked to upload a new one.", "سيُطلب من العميل رفع إيصال جديد."), action: t("Reject receipt", "رفض الإيصال"), danger: true, reason: t("Reason", "السبب"), run: (reason) => decide.mutate({ id: p.p_id, status, reason }) }
    );

  return (
    <div className="max-w-4xl">
      <PageHead title={t("Payments", "المدفوعات")} intro={isProvider ? t("Once a payment is confirmed, the platform pays you the stage price.", "بعد تأكيد الدفعة، تدفع لك المنصة سعر المرحلة.") : undefined} />
      <StatusFilter kind="payment" statuses={STATUSES} value={filters.status} onChange={(v) => setFilter("status", v)} />
      <Loadable query={query} skeleton={<PaymentsListSkeleton isProvider={isProvider} />} empty={<Empty title={t("No payments here", "لا توجد مدفوعات هنا")}>{t("A payment appears when a stage is approved.", "تظهر الدفعة عند اعتماد إحدى المراحل.")}</Empty>}>
        {(data) => (
          <>
            <Rows>
              {data.items.map((p) => (
                <li key={p.p_id} className="px-5 py-5 sm:px-7">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                    <div className="min-w-0">
                      <h2 className="text-[17px]" dir="auto">{p.milestone.title}</h2>
                      <p className="text-sm text-ink-2"><Link to={`/contracts/${p.contract_id}`} viewTransition className="hover:text-clay hover:underline" dir="auto">{p.post.title}</Link><span className="text-ink-3">{t(", ", "، ")}{date(p.created_at, lang)}</span></p>
                    </div>
                    <div className="text-end">
                      <p className="font-medium">{money(isProvider ? p.milestone.amount : p.total_amount, lang)}</p>
                      {!isProvider && <p className="text-sm text-ink-3">{t(`includes ${money(p.fee_amount, lang)} fee`, `شامل رسوم ${money(p.fee_amount, lang)}`)}</p>}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Status value={p.status} kind="payment" />
                    {p.permissions.canUploadProof && <Button size="sm" onClick={() => setPaying({ p_id: p.p_id, title: p.milestone.title, amount: p.milestone.amount, fee: p.fee_amount, total: p.total_amount })}>{p.status === "REJECTED" ? t("Upload a new receipt", "ارفع إيصالًا جديدًا") : t("Pay", "ادفع")}</Button>}
                    {p.permissions.canViewProof && <Button size="sm" variant="quiet" onClick={() => viewProof.mutate(p)}>{t("View receipt", "عرض الإيصال")}</Button>}
                    {p.permissions.allowedStatuses.map((status) => <Button key={status} size="sm" variant={status === "COMPLETED" ? "primary" : "plain"} onClick={() => ask(p, status)}>{status === "COMPLETED" ? t("Confirm", "تأكيد") : t("Reject", "رفض")}</Button>)}
                  </div>
                </li>
              ))}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
      {receipt && <PhotoViewer photos={receipt} onClose={() => setReceipt(null)} />}
      <PayDialog payment={paying} onClose={() => setPaying(null)} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={decide.isPending} />
    </div>
  );
}
