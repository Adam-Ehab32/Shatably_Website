import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { Button, IconButton, Input, Loadable, Notice, PageHead, Panel, Textarea } from "@/components/ui";
import { OfferFormSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { dayInput, LIMITS, money } from "@/lib/format";
import { useAction, useForm, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";

export function NewOffer() {
  const { postId } = useParams();
  const { t } = useLang();
  const query = useQuery({ queryKey: ["posts", postId], queryFn: () => api.posts.get(postId) });
  return (
    <Loadable query={query} skeleton={<OfferFormSkeleton />}>
      {({ post, permissions }) =>
        permissions.canApply ? (
          <OfferForm post={post} back={`/posts/${postId}`} />
        ) : (
          <>
            <PageHead back={[`/posts/${postId}`]} title={post.title} />
            <Notice title={t("You can't make an offer on this job", "لا يمكنك تقديم عرض على هذا المشروع")}>
              {t("It may be closed, you may have already made one, or your account isn't verified yet.", "قد يكون مغلقًا، أو قدّمت عرضًا بالفعل، أو حسابك غير موثّق بعد.")}
            </Notice>
          </>
        )
      }
    </Loadable>
  );
}

export function EditOffer() {
  const { appId } = useParams();
  const query = useQuery({ queryKey: ["applications", appId], queryFn: () => api.applications.get(appId) });
  return <Loadable query={query} skeleton={<OfferFormSkeleton />}>{({ application }) => <OfferForm post={application.jobPost} offer={application} back={`/applications/${appId}`} />}</Loadable>;
}

let nextKey = 0;
const stage = (m = {}) => ({ key: ++nextKey, title: m.title ?? "", amount: m.amount ?? "", due_date: m.due_date?.slice(0, 10) ?? "", description: m.description ?? "" });
// Work in piastres: adding 0.1 + 0.2 in floats would fail the API's "stages add up to the bid" check
const sumStages = (stages) => stages.reduce((sum, s) => sum + Math.round(Number(s.amount || 0) * 100), 0) / 100;

function OfferForm({ post, offer, back }) {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const form = useForm({ message: offer?.message ?? "", start_date: offer?.start_date?.slice(0, 10) ?? dayInput(3), duration: offer?.duration ?? "" });
  const [stages, setStages] = useState(() => (offer?.milestones ?? [{}]).map(stage));
  const total = sumStages(stages);
  // The API takes offers from EGP 500 to 500,000 in total
  const outOfRange = total > 0 && (total < LIMITS.BID_MIN || total > LIMITS.BID_MAX);
  const title = offer ? t("Edit your offer", "تعديل عرضك") : t("Make an offer", "قدّم عرضًا");
  useTitle(title);

  const save = useAction(
    () => {
      const body = {
        ...form.values,
        bid: total,
        milestones: stages.map(({ key, description, amount, ...rest }) => ({ ...rest, amount: Number(amount), ...(description ? { description } : {}) })),
      };
      return offer ? api.applications.update(offer.app_id, body) : api.posts.apply(post.post_id, body);
    },
    {
      success: offer ? t("Offer updated", "تم تحديث العرض") : t("Offer sent", "تم إرسال العرض"),
      onSuccess: (saved) => navigate(`/applications/${saved.app_id}`, { replace: true, viewTransition: true }),
      onError: form.takeErrors,
    }
  );
  const change = (key, name, value) => setStages((list) => list.map((s) => (s.key === key ? { ...s, [name]: value } : s)));

  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="max-w-3xl space-y-6">
      <PageHead back={[back]} title={title} intro={<bdi>{post.title}</bdi>} />

      <Panel className="grid gap-6 sm:grid-cols-2">
        <Input label={t("Start date", "تاريخ البدء")} type="date" min={dayInput()} required {...form.bind("start_date")} />
        <Input label={t("Duration", "المدة")} placeholder={t("3 weeks", "3 أسابيع")} required maxLength={50} dir="auto" {...form.bind("duration")} />
        <Textarea label={t("Message to the client", "رسالة إلى العميل")} optional maxLength={2000} className="sm:col-span-2" {...form.bind("message")} />
      </Panel>

      <section>
        <h2 className="text-xl">{t("Stages", "المراحل")}</h2>
        <p className="mt-1 mb-4 text-ink-2">{t("The client approves and pays for one stage at a time. Your price is the total of all stages.", "يعتمد العميل كل مرحلة ويدفعها على حدة. السعر الكلي هو مجموع المراحل.")}</p>
        <ol className="space-y-4">
          {stages.map((s, i) => (
            <Panel as="li" key={s.key} className="animate-rise">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base">{t(`Stage ${i + 1}`, `المرحلة ${i + 1}`)}</h3>
                {stages.length > 1 && <IconButton label={t("Remove stage", "حذف المرحلة")} className="-my-2" onClick={() => setStages((l) => l.filter((x) => x.key !== s.key))}><Trash2 size={17} /></IconButton>}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label={t("What gets done", "ما الذي سينجز")} required maxLength={150} dir="auto" className="sm:col-span-2" value={s.title} onChange={(e) => change(s.key, "title", e.target.value)} />
                <Input label={t("Price (EGP)", "السعر (ج.م)")} type="number" min="0.01" max={LIMITS.MILESTONE_MAX} step="0.01" dir="ltr" required value={s.amount} onChange={(e) => change(s.key, "amount", e.target.value)} />
                <Input label={t("Due date", "موعد التسليم")} type="date" min={form.values.start_date} required value={s.due_date} onChange={(e) => change(s.key, "due_date", e.target.value)} />
                <Textarea label={t("Details", "التفاصيل")} optional rows={2} maxLength={2000} className="sm:col-span-2" value={s.description} onChange={(e) => change(s.key, "description", e.target.value)} />
              </div>
            </Panel>
          ))}
        </ol>
        {stages.length < 20 && <Button variant="quiet" className="mt-4" onClick={() => setStages((l) => [...l, stage()])}><Plus size={17} />{t("Add a stage", "أضف مرحلة")}</Button>}
      </section>

      <div className="sticky bottom-[76px] z-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-night px-6 py-4 text-chalk lg:bottom-6">
        <p><span className="block text-sm opacity-75">{t("Your price", "السعر الكلي")}</span><span className="font-display text-xl font-medium">{money(total, lang)}</span>{outOfRange && <span className="block text-sm text-[#f3b8a8]" role="alert">{t(`Your price must be between ${money(LIMITS.BID_MIN, lang)} and ${money(LIMITS.BID_MAX, lang)}`, `يجب أن يكون السعر بين ${money(LIMITS.BID_MIN, lang)} و${money(LIMITS.BID_MAX, lang)}`)}</span>}</p>
        <Button type="submit" busy={save.isPending} disabled={outOfRange}>{offer ? t("Save offer", "حفظ العرض") : t("Send offer", "إرسال العرض")}</Button>
      </div>
    </form>
  );
}
