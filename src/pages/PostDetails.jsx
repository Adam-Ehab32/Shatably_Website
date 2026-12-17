import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronDown, ImagePlus, MapPin, Trash2 } from "lucide-react";
import { Button, ButtonLink, ConfirmDialog, Dialog, Empty, Facts, FileDrop, IconButton, Loadable, Notice, PageHead, Panel, SearchBox, Status, Textarea, Trade } from "@/components/ui";
import { clientName, MessageButton, OfferFacts, ProviderLine, Rows, StagePlan } from "@/components/records";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ago, money, providerName } from "@/lib/format";
import { useAction, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { propertyLabel } from "@/lib/labels";

export default function PostDetails() {
  const { postId } = useParams();
  const query = useQuery({ queryKey: ["posts", postId], queryFn: () => api.posts.get(postId) });
  return <Loadable query={query}>{(data) => <Details {...data} />}</Loadable>;
}

function Details({ post, permissions, applications, invitations, myApplication, myInvitation }) {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [confirm, setConfirm] = useState(null);
  const [inviting, setInviting] = useState(false);
  useTitle(post.title);

  const setStatus = useAction((status) => api.posts.setStatus(post.post_id, status), { success: t("Job updated", "تم تحديث المشروع"), onSuccess: () => setConfirm(null) });
  const STATUS_ACTIONS = {
    CANCELLED: [t("Cancel job", "إلغاء المشروع"), t("Pending offers will be declined and invitations removed. This can't be undone.", "سيتم رفض العروض المعلقة وحذف الدعوات. لا يمكن التراجع عن ذلك."), true],
    COMPLETED: [t("Mark as completed", "تحديد كمكتمل"), t("Use this when all the work on this job is done.", "استخدم هذا عند انتهاء كل أعمال المشروع.")],
    BANNED: [t("Ban job", "حظر المشروع"), t("The job is hidden from professionals until an admin reopens it.", "سيُخفى المشروع عن مقدمي الخدمة حتى يعيد مشرف فتحه."), true],
    OPEN: [t("Reopen job", "إعادة فتح المشروع"), t("The job becomes visible to professionals again.", "سيظهر المشروع لمقدمي الخدمة مرة أخرى.")],
  };

  return (
    <div className="max-w-5xl">
      <PageHead
        back={["/posts", user.role === "client" ? t("My jobs", "مشاريعي") : t("Jobs", "المشاريع")]}
        title={post.title}
        intro={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Status value={post.status} />
            <span className="inline-flex items-center gap-1.5"><MapPin size={16} strokeWidth={1.6} aria-hidden="true" /><bdi>{post.location}</bdi></span>
            <span className="text-sm text-ink-3">{ago(post.created_at, lang)}</span>
          </span>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <Panel className="space-y-6">
            {post.description ? <p className="whitespace-pre-line" dir="auto">{post.description}</p> : <p className="text-ink-3">{t("No description was added.", "لم تتم إضافة وصف.")}</p>}
            <div className="flex flex-wrap gap-2">{post.trades.map((x) => <Trade key={x.type} code={x.type} count={x.count} />)}</div>
            <Photos post={post} canAdd={permissions.canAddPhotos} />
          </Panel>
          {permissions.canViewApplications && <Offers applications={applications} />}
          {permissions.canViewApplications && invitations.length > 0 && <Invited invitations={invitations} />}
        </div>

        <Panel as="aside" className="space-y-6 lg:sticky lg:top-24">
          <div>
            <p className="text-sm text-ink-3">{t("Budget", "الميزانية")}</p>
            <p className="font-display text-2xl font-medium">{money(post.budget, lang) ?? t("Open", "مفتوحة")}</p>
          </div>
          <Facts className="!grid-cols-1" items={[
            [t("Property", "نوع العقار"), propertyLabel(post.property_type, t)],
            [t("Size", "المساحة"), post.property_space],
            [t("Posted by", "صاحب المشروع"), user.role !== "client" && clientName(post.client)],
          ]} />

          <div className="flex flex-col gap-2">
            {permissions.canApply && <ButtonLink to={`/posts/${post.post_id}/apply`}>{t("Make an offer", "قدّم عرضًا")}</ButtonLink>}
            {permissions.canInvite && <Button onClick={() => setInviting(true)}>{t("Invite a professional", "ادعُ مقدم خدمة")}</Button>}
            {permissions.canEdit && <ButtonLink to={`/posts/${post.post_id}/edit`} variant="quiet">{t("Edit job", "تعديل المشروع")}</ButtonLink>}
            {myApplication && <ButtonLink to={`/applications/${myApplication.app_id}`} variant="soft">{t("View your offer", "عرض عرضك")}</ButtonLink>}
            {(myApplication || myInvitation) && <MessageButton body={{ client_id: post.client.u_id }} />}
            {permissions.allowedStatuses.map((status) => {
              const [label, body, danger] = STATUS_ACTIONS[status];
              return <Button key={status} variant={danger ? "plain" : "quiet"} onClick={() => setConfirm({ title: label, body, action: label, danger, run: () => setStatus.mutate(status) })}>{label}</Button>;
            })}
          </div>

          {user.role === "provider" && !permissions.canApply && !myApplication && post.status === "OPEN" && user.provider?.doc_status !== "APPROVED" && (
            <p className="text-sm text-ink-2">
              {t("You can make offers once your account is verified.", "يمكنك تقديم العروض بعد توثيق حسابك.")}{" "}
              <Link to="/settings?tab=verification" className="font-medium text-clay underline">{t("Upload papers", "ارفع الأوراق")}</Link>
            </p>
          )}
          {myInvitation?.status === "PENDING" && <Notice tone="sage" title={t("You were invited", "تمت دعوتك")}>{myInvitation.message}</Notice>}
        </Panel>
      </div>

      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={setStatus.isPending} />
      <InviteDialog open={inviting} onClose={() => setInviting(false)} postId={post.post_id} />
    </div>
  );
}

function Photos({ post, canAdd }) {
  const { t } = useLang();
  const [viewing, setViewing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [files, setFiles] = useState([]);
  const room = 10 - post.photos.length;
  const add = useAction(() => api.posts.addPhotos(post.post_id, files), { success: t("Photos added", "تمت إضافة الصور"), onSuccess: () => { setAdding(false); setFiles([]); } });
  const remove = useAction((id) => api.posts.deletePhoto(post.post_id, id), { success: t("Photo removed", "تم حذف الصورة") });
  if (!post.photos.length && !canAdd) return null;

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {post.photos.map((photo, i) => (
          <li key={photo.id} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
            <button type="button" className="size-full" onClick={() => setViewing(photo)}>
              <img src={photo.url} alt={t(`Photo ${i + 1} of the space`, `صورة ${i + 1} للمكان`)} loading="lazy" className="size-full object-cover transition duration-700 ease-soft group-hover:scale-[1.04]" />
            </button>
            {canAdd && <IconButton label={t("Remove photo", "حذف الصورة")} className="!absolute end-1.5 top-1.5 bg-paper/90" onClick={() => remove.mutate(photo.id)}><Trash2 size={16} /></IconButton>}
          </li>
        ))}
        {canAdd && room > 0 && (
          <li>
            <button type="button" onClick={() => setAdding(true)} className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#d9cdbf] text-sm text-ink-2 transition duration-300 hover:bg-sand/60">
              <ImagePlus size={20} strokeWidth={1.5} className="text-clay" />{t("Add photos", "أضف صورًا")}
            </button>
          </li>
        )}
      </ul>
      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} title={t("Photo", "صورة")} wide>
        <img src={viewing?.url} alt="" className="max-h-[70dvh] w-full rounded-2xl object-contain" />
      </Dialog>
      <Dialog open={adding} onClose={() => setAdding(false)} title={t("Add photos", "أضف صورًا")}>
        <FileDrop files={files} onChange={setFiles} max={room} label={t("Choose photos", "اختر الصور")} />
        <div className="mt-6 flex justify-end"><Button disabled={!files.length} busy={add.isPending} onClick={() => add.mutate()}>{t("Upload", "رفع")}</Button></div>
      </Dialog>
    </div>
  );
}

function Offers({ applications }) {
  const { t } = useLang();
  const [sort, setSort] = useState("price");
  const sorted = [...applications].sort((a, b) => {
    const pending = (x) => (x.status === "ACCEPTED" ? 0 : x.status === "PENDING" ? 1 : 2);
    return pending(a) - pending(b) || (sort === "price" ? a.bid - b.bid : (b.provider.avg_rating ?? 0) - (a.provider.avg_rating ?? 0));
  });
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl">{t(`Offers (${applications.length})`, `العروض (${applications.length})`)}</h2>
        {applications.length > 1 && (
          <select aria-label={t("Sort offers", "ترتيب العروض")} className="control !min-h-10 !w-auto !rounded-full text-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="price">{t("Lowest price first", "الأقل سعرًا أولًا")}</option>
            <option value="rating">{t("Best rated first", "الأعلى تقييمًا أولًا")}</option>
          </select>
        )}
      </div>
      {applications.length === 0 ? (
        <Empty title={t("No offers yet", "لا توجد عروض بعد")}>{t("We'll let you know when one arrives. You can also invite someone directly.", "سنخبرك عند وصول أول عرض. يمكنك أيضًا دعوة مقدم خدمة مباشرة.")}</Empty>
      ) : (
        <div className="stagger space-y-4">{sorted.map((app) => <Offer key={app.app_id} app={app} />)}</div>
      )}
    </section>
  );
}

export function OfferActions({ app }) {
  const { t } = useLang();
  const [confirm, setConfirm] = useState(null);
  const decide = useAction(({ status, reason }) => api.applications.setStatus(app.app_id, status, reason), {
    success: t("Offer updated", "تم تحديث العرض"),
    onSuccess: () => setConfirm(null),
  });
  const { canAccept, canDecline, canWithdraw } = app.permissions;
  if (!canAccept && !canDecline && !canWithdraw) return null;
  return (
    <>
      {canAccept && <Button size="sm" onClick={() => setConfirm({ title: t("Accept this offer?", "قبول هذا العرض؟"), body: t("A contract starts with these stages and prices.", "سيبدأ عقد بهذه المراحل والأسعار."), action: t("Accept offer", "قبول العرض"), run: () => decide.mutate({ status: "ACCEPTED" }) })}>{t("Accept", "قبول")}</Button>}
      {canDecline && <Button size="sm" variant="plain" onClick={() => setConfirm({ title: t("Decline this offer?", "رفض هذا العرض؟"), body: t("They'll be told, along with your reason if you add one.", "سيتم إخطاره، مع السبب إن كتبته."), action: t("Decline offer", "رفض العرض"), danger: true, reason: t("Reason", "السبب"), run: (reason) => decide.mutate({ status: "REJECTED", reason }) })}>{t("Decline", "رفض")}</Button>}
      {canWithdraw && <Button size="sm" variant="plain" onClick={() => setConfirm({ title: t("Withdraw your offer?", "سحب عرضك؟"), body: t("You won't be able to make another offer on this job.", "لن تتمكن من تقديم عرض آخر على هذا المشروع."), action: t("Withdraw offer", "سحب العرض"), danger: true, run: () => decide.mutate({ status: "WITHDRAWN" }) })}>{t("Withdraw", "سحب العرض")}</Button>}
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={decide.isPending} />
    </>
  );
}

function Offer({ app }) {
  const { t, lang } = useLang();
  const { user } = useAuth();
  return (
    <Panel as="article" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Link to={`/providers/${app.provider_id}`} viewTransition className="rounded-full transition-opacity hover:opacity-75"><ProviderLine provider={app.provider} /></Link>
        <div className="text-end"><p className="font-display text-xl font-medium">{money(app.bid, lang)}</p>{app.status !== "PENDING" && <Status value={app.status} />}</div>
      </div>
      <OfferFacts offer={app} />
      {app.message && <p className="whitespace-pre-line" dir="auto">{app.message}</p>}
      <details className="group">
        <summary className="inline-flex min-h-9 list-none items-center gap-1.5 text-sm font-medium text-clay [&::-webkit-details-marker]:hidden">
          {t(`See the ${app.milestones.length}-stage plan`, `عرض خطة المراحل (${app.milestones.length})`)}
          <ChevronDown size={16} className="transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <div className="animate-fade pt-4"><StagePlan milestones={app.milestones} /></div>
      </details>
      <div className="flex flex-wrap items-center gap-2">
        <OfferActions app={app} />
        {app.contract && <ButtonLink to={`/contracts/${app.contract.c_id}`} size="sm" variant="soft">{t("Open contract", "فتح العقد")}</ButtonLink>}
        {user.role === "client" && <MessageButton size="sm" body={{ provider_id: app.provider_id }} />}
      </div>
    </Panel>
  );
}

function Invited({ invitations }) {
  const { t } = useLang();
  const cancel = useAction((id) => api.invitations.cancel(id), { success: t("Invitation cancelled", "تم إلغاء الدعوة") });
  return (
    <section>
      <h2 className="mb-4 text-xl">{t("Invited", "المدعوون")}</h2>
      <Rows>
        {invitations.map((inv) => (
          <li key={inv.inv_id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
            <Link to={`/providers/${inv.provider_id}`} viewTransition><ProviderLine provider={inv.provider} /></Link>
            <span className="flex items-center gap-2">
              <Status value={inv.status} />
              {inv.permissions.canCancel && <Button size="sm" variant="plain" busy={cancel.isPending && cancel.variables === inv.inv_id} onClick={() => cancel.mutate(inv.inv_id)}>{t("Cancel", "إلغاء")}</Button>}
            </span>
          </li>
        ))}
      </Rows>
    </section>
  );
}

function InviteDialog({ open, onClose, postId }) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState(null);
  const [message, setMessage] = useState("");
  const providers = useQuery({ queryKey: ["providers", { forPost: postId, q }], queryFn: () => api.providers.list({ forPost: postId, q, limit: 30, sort: "rating" }), enabled: open, placeholderData: keepPreviousData });
  const invite = useAction(() => api.posts.invite(postId, { provider_id: chosen.u_id, message: message.trim() || undefined }), {
    success: t("Invitation sent", "تم إرسال الدعوة"),
    onSuccess: () => { setChosen(null); setMessage(""); onClose(); },
  });

  return (
    <Dialog open={open} onClose={() => { setChosen(null); onClose(); }} title={chosen ? t(`Invite ${providerName(chosen)}`, `دعوة ${providerName(chosen)}`) : t("Invite a professional", "ادعُ مقدم خدمة")}>
      {chosen ? (
        <form key="message" className="animate-fade" onSubmit={(e) => { e.preventDefault(); invite.mutate(); }}>
          <Textarea label={t("Message", "رسالة")} optional maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="plain" onClick={() => setChosen(null)}>{t("Choose someone else", "اختيار شخص آخر")}</Button>
            <Button type="submit" busy={invite.isPending}>{t("Send invitation", "إرسال الدعوة")}</Button>
          </div>
        </form>
      ) : (
        <div key="list" className="animate-fade">
          <SearchBox value={q} onChange={setQ} placeholder={t("Search by name", "ابحث بالاسم")} className="mb-4" />
          <Loadable query={providers} rows={3} rowClass="h-16" empty={<p className="py-6 text-center text-ink-2">{t("No one matches that name.", "لا يوجد اسم مطابق.")}</p>}>
            {(data) => (
              <ul className="divide-y divide-line">
                {data.items.map((p) => (
                  <li key={p.u_id} className="flex items-center justify-between gap-3 py-3">
                    <ProviderLine provider={p} />
                    {p.permissions?.canInvite ? <Button size="sm" variant="soft" onClick={() => setChosen(p)}>{t("Invite", "دعوة")}</Button> : <span className="shrink-0 text-sm text-ink-3">{p.alreadyApplied ? t("Made an offer", "قدّم عرضًا") : t("Invited", "تمت دعوته")}</span>}
                  </li>
                ))}
              </ul>
            )}
          </Loadable>
        </div>
      )}
    </Dialog>
  );
}
