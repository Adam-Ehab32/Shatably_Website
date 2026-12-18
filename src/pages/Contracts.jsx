import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Star } from "lucide-react";
import { Button, ConfirmDialog, Dialog, Empty, Facts, FileDrop, Loadable, PageHead, Pager, Panel, StarInput, Status, Textarea } from "@/components/ui";
import { MessageButton, RowLink, Rows } from "@/components/records";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, money } from "@/lib/format";
import { keepWhilePaging, tabQueries, useAction, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { Progress } from "./Home";
import { StatusFilter } from "./Offers";

const STATUSES = ["ACTIVE", "COMPLETED", "TERMINATED"];

export function Contracts() {
  const { t, lang } = useLang();
  const { filters, setFilter } = useFilters();
  const query = useQuery({ queryKey: ["contracts", filters], queryFn: () => api.contracts.list(filters), placeholderData: keepWhilePaging(["contracts", filters]) });
  usePrefetch(tabQueries("contracts", api.contracts.list, filters, ["", ...STATUSES]));
  useTitle(t("Contracts", "العقود"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Contracts", "العقود")} />
      <StatusFilter statuses={STATUSES} value={filters.status} onChange={(v) => setFilter("status", v)} />
      <Loadable query={query} empty={<Empty title={t("No contracts here", "لا توجد عقود هنا")}>{t("A contract starts as soon as an offer is accepted.", "يبدأ العقد بمجرد قبول أحد العروض.")}</Empty>}>
        {(data) => (
          <>
            <Rows>
              {data.items.map((c) => (
                <RowLink key={c.c_id} to={`/contracts/${c.c_id}`}>
                  <div className="grid gap-4 sm:grid-cols-[1fr_220px] sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-[17px]" dir="auto">{c.post.title}</h2><Status value={c.status} /></div>
                      <p className="text-sm text-ink-2"><bdi>{c.counterpart?.name ?? [c.client?.name, c.provider?.name].join(t(" with ", " مع "))}</bdi><span className="text-ink-3">{t(", ", "، ")}{date(c.created_at, lang)}</span></p>
                    </div>
                    <Progress {...c.progress} />
                  </div>
                </RowLink>
              ))}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
    </div>
  );
}

export function ContractDetails() {
  const { contractId } = useParams();
  const query = useQuery({ queryKey: ["contracts", contractId], queryFn: () => api.contracts.get(contractId) });
  return <Loadable query={query}>{(data) => <Details data={data} />}</Loadable>;
}

const DOT = {
  PENDING: "bg-sand text-ink-3",
  IN_PROGRESS: "bg-mist-soft text-mist-ink",
  SUBMITTED: "bg-honey-soft text-honey-ink",
  REJECTED: "bg-rose-soft text-rose-ink",
  COMPLETED: "bg-[#8aa893] text-paper",
};

function Details({ data }) {
  const { contract, post, counterpart, client, provider, application, milestones, review, permissions } = data;
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [confirm, setConfirm] = useState(null);
  const [paying, setPaying] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  useTitle(post.title);
  const done = { onSuccess: () => setConfirm(null) };
  const moveStage = useAction(({ id, status }) => api.contracts.setMilestone(contract.c_id, id, status), { success: t("Stage updated", "تم تحديث المرحلة"), ...done });
  const setStatus = useAction((status) => api.contracts.setStatus(contract.c_id, status), { success: t("Contract updated", "تم تحديث العقد"), ...done });

  const ACTIONS = {
    IN_PROGRESS: { label: t("Start work", "ابدأ العمل"), variant: "quiet" },
    SUBMITTED: { label: t("Send for approval", "أرسل للاعتماد"), variant: "primary", body: t("The client will be asked to check this stage.", "سيُطلب من العميل مراجعة هذه المرحلة.") },
    COMPLETED: { label: t("Approve stage", "اعتماد المرحلة"), variant: "primary", body: t("Payment for this stage becomes due. This can't be undone.", "سيصبح دفع هذه المرحلة مستحقًا. لا يمكن التراجع عن ذلك.") },
    REJECTED: { label: t("Ask for changes", "طلب تعديلات"), variant: "plain", body: t("The stage goes back to the professional. Send a message to explain what to change.", "ستعود المرحلة إلى مقدم الخدمة. أرسل رسالة توضح المطلوب تعديله.") },
  };
  const act = (m, status) => {
    const { label, body } = ACTIONS[status];
    const run = () => moveStage.mutate({ id: m.m_id, status });
    if (!body) return run();
    setConfirm({ title: `${label}: ${m.title}`, body, action: label, run });
  };
  const people = counterpart ? [counterpart] : [client, provider];

  return (
    <div className="max-w-5xl">
      <PageHead back={["/contracts", t("Contracts", "العقود")]} title={post.title} intro={<span className="flex flex-wrap items-center gap-3"><Status value={contract.status} /><span className="text-sm">{t("Since", "منذ")} {date(contract.created_at, lang)}</span></span>} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <ol>
            {milestones.map((m, i) => (
              <li key={m.m_id} className="relative flex gap-4 pb-6 last:pb-0 sm:gap-6">
                {i < milestones.length - 1 && <span aria-hidden="true" className={`absolute start-[19px] top-12 bottom-0 w-0.5 rounded-full transition-colors duration-700 ${m.status === "COMPLETED" ? "bg-[#8aa893]" : "bg-line"}`} />}
                <span aria-hidden="true" className={`relative mt-5 grid size-10 shrink-0 place-items-center rounded-full font-display text-sm font-medium transition-colors duration-700 ${DOT[m.status]}`}>{m.status === "COMPLETED" ? <Check size={18} /> : i + 1}</span>
                <Panel as="div" className="min-w-0 flex-1 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0"><h2 className="text-[17px]" dir="auto">{m.title}</h2><p className="text-sm text-ink-3">{t("Due", "تسليم")} {date(m.due_date, lang)}</p></div>
                    <div className="text-end"><p className="font-medium">{money(m.amount, lang)}</p></div>
                  </div>
                  {m.description && <p className="whitespace-pre-line text-ink-2" dir="auto">{m.description}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <Status value={m.status} kind="milestone" />
                    {m.payment && <Status value={m.payment.status} kind="payment" />}
                  </div>
                  {(m.permissions.allowedStatuses.length > 0 || m.permissions.canUploadPayment) && (
                    <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                      {m.permissions.allowedStatuses.map((status) => (
                        <Button key={status} size="sm" variant={ACTIONS[status].variant} busy={moveStage.isPending && moveStage.variables.id === m.m_id && moveStage.variables.status === status} onClick={() => act(m, status)}>{ACTIONS[status].label}</Button>
                      ))}
                      {m.permissions.canUploadPayment && <Button size="sm" onClick={() => setPaying({ p_id: m.payment.p_id, total: m.payment.total_amount, fee: m.payment.fee_amount, amount: m.amount, title: m.title })}>{t(`Pay ${money(m.payment.total_amount, lang)}`, `ادفع ${money(m.payment.total_amount, lang)}`)}</Button>}
                    </div>
                  )}
                </Panel>
              </li>
            ))}
          </ol>

          {review ? (
            <Panel>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg">{user.role === "client" ? t("Your review", "تقييمك") : t("Client review", "تقييم العميل")}</h2>
                {review.permissions.canEdit && <Button size="sm" variant="plain" onClick={() => setReviewing(true)}>{t("Edit", "تعديل")}</Button>}
              </div>
              <p className="mt-2 flex gap-0.5" role="img" aria-label={t(`${review.rating} out of 5`, `${review.rating} من 5`)}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={19} className={n <= review.rating ? "fill-[#e0a458] text-[#e0a458]" : "text-line-strong"} />)}</p>
              {review.comment && <p className="mt-3" dir="auto">{review.comment}</p>}
              {review.status === "UNPUBLISHED" && <p className="mt-3 text-sm text-ink-3">{t("Hidden by our team", "أخفاه فريقنا")}</p>}
            </Panel>
          ) : permissions.canReview && (
            <div className="flex animate-rise flex-wrap items-center justify-between gap-4 rounded-3xl bg-wash px-7 py-6">
              <div><h2 className="text-lg">{t("The work is done. How was it?", "انتهى العمل. كيف كانت التجربة؟")}</h2><p className="text-ink-2">{t("Your review helps the next homeowner choose.", "تقييمك يساعد صاحب البيت التالي على الاختيار.")}</p></div>
              <Button onClick={() => setReviewing(true)}>{t("Write a review", "اكتب تقييمًا")}</Button>
            </div>
          )}
        </div>

        <Panel as="aside" className="space-y-6 lg:sticky lg:top-24">
          <div><p className="text-sm text-ink-3">{t("Contract value", "قيمة العقد")}</p><p className="font-display text-2xl font-medium">{money(application.bid, lang)}</p></div>
          <Progress completed={milestones.filter((m) => m.status === "COMPLETED").length} total={milestones.length} />
          <Facts className="!grid-cols-1" items={[[t("Started", "تاريخ البدء"), date(application.start_date, lang)], [t("Duration", "المدة"), application.duration]]} />
          {people.filter(Boolean).map((p) => (
            <div key={p.u_id} className="border-t border-line pt-5">
              <p className="text-sm text-ink-3">{p.role === "client" ? t("Client", "العميل") : t("Professional", "مقدم الخدمة")}</p>
              {p.role === "provider" ? <Link to={`/providers/${p.u_id}`} viewTransition className="font-medium hover:text-clay" dir="auto">{p.name}</Link> : <p className="font-medium" dir="auto">{p.name}</p>}
              <p><a href={`tel:${p.phone_num}`} dir="ltr" className="text-sm text-clay hover:underline">{p.phone_num}</a></p>
              <p className="truncate"><a href={`mailto:${p.email}`} dir="ltr" className="text-sm text-clay hover:underline">{p.email}</a></p>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            {permissions.canChat && <MessageButton body={user.role === "client" ? { provider_id: counterpart.u_id } : { client_id: counterpart.u_id }} />}
            {permissions.canChangeStatus && (
              <>
                <Button variant="quiet" onClick={() => setConfirm({ title: t("Complete this contract?", "إكمال هذا العقد؟"), body: t("This closes the contract even if some stages aren't approved.", "سيُغلق العقد حتى لو لم تُعتمد بعض المراحل."), action: t("Complete contract", "إكمال العقد"), run: () => setStatus.mutate("COMPLETED") })}>{t("Complete contract", "إكمال العقد")}</Button>
                <Button variant="danger" onClick={() => setConfirm({ title: t("Terminate this contract?", "إنهاء هذا العقد؟"), body: t("Work stops and both people are told. This can't be undone.", "سيتوقف العمل ويتم إخطار الطرفين. لا يمكن التراجع عن ذلك."), action: t("Terminate contract", "إنهاء العقد"), danger: true, run: () => setStatus.mutate("TERMINATED") })}>{t("Terminate contract", "إنهاء العقد")}</Button>
              </>
            )}
          </div>
        </Panel>
      </div>

      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={moveStage.isPending || setStatus.isPending} />
      <PayDialog payment={paying} onClose={() => setPaying(null)} />
      <Dialog open={reviewing} onClose={() => setReviewing(false)} title={review ? t("Edit your review", "تعديل تقييمك") : t("Write a review", "اكتب تقييمًا")}>
        <ReviewForm contractId={contract.c_id} review={review} onDone={() => setReviewing(false)} />
      </Dialog>
    </div>
  );
}

// payment = { p_id, title, amount, fee, total }
export function PayDialog({ payment, onClose }) {
  const { t, lang } = useLang();
  const [files, setFiles] = useState([]);
  const close = () => { setFiles([]); onClose(); };
  const upload = useAction(() => api.payments.uploadProof(payment.p_id, files[0]), { success: t("Receipt sent for checking", "تم إرسال الإيصال للمراجعة"), onSuccess: close });
  return (
    <Dialog open={Boolean(payment)} onClose={close} title={t("Pay for this stage", "ادفع قيمة المرحلة")}>
      <p className="text-ink-2" dir="auto">{payment?.title}</p>
      <dl className="my-5 space-y-2 rounded-2xl bg-sand/70 px-5 py-4">
        <div className="flex justify-between"><dt>{t("Stage price", "سعر المرحلة")}</dt><dd>{money(payment?.amount, lang)}</dd></div>
        <div className="flex justify-between"><dt>{t("Platform fee", "رسوم المنصة")}</dt><dd>{money(payment?.fee, lang)}</dd></div>
        <div className="flex justify-between border-t border-line-strong pt-2 font-medium"><dt>{t("Total", "الإجمالي")}</dt><dd>{money(payment?.total, lang)}</dd></div>
      </dl>
      <p className="mb-3">{t("Transfer the total, then upload a photo of the receipt. Our team checks it before paying your professional.", "حوّل الإجمالي، ثم ارفع صورة الإيصال. يراجعها فريقنا قبل الدفع لمقدم الخدمة.")}</p>
      <FileDrop files={files} onChange={setFiles} max={1} label={t("Choose the receipt", "اختر صورة الإيصال")} />
      <div className="mt-6 flex justify-end"><Button disabled={!files.length} busy={upload.isPending} onClick={() => upload.mutate()}>{t("Send receipt", "إرسال الإيصال")}</Button></div>
    </Dialog>
  );
}

function ReviewForm({ contractId, review, onDone }) {
  const { t } = useLang();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const save = useAction(() => (review ? api.reviews.update(review.r_id, { rating, comment }) : api.contracts.review(contractId, { rating, comment })), { success: t("Thanks for your review", "شكرًا على تقييمك"), onSuccess: onDone });
  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="space-y-5">
      <StarInput value={rating} onChange={setRating} />
      <Textarea label={t("What went well, or didn't?", "ما الذي أعجبك أو لم يعجبك؟")} optional maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="flex justify-end"><Button type="submit" disabled={!rating} busy={save.isPending}>{review ? t("Save review", "حفظ التقييم") : t("Post review", "نشر التقييم")}</Button></div>
    </form>
  );
}
