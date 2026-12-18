import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import { Avatar, Button, ConfirmDialog, Dialog, Empty, Input, Loadable, PageHead, Pager, Panel, PhoneInput, Rating, SearchBox, Select, Status, Tag, Trade } from "@/components/ui";
import { PhotoViewer } from "@/components/photos";
import { ProviderLine, Rows } from "@/components/records";
import { AdminReviewsSkeleton, DocsListSkeleton, PapersSkeleton, TeamListSkeleton, UsersListSkeleton, VerificationListSkeleton } from "@/components/skeletons";
import { api, protectedFiles } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, personName } from "@/lib/format";
import { keepWhilePaging, tabQueries, useAction, useFilters, useForm, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { CITIES, roleLabel } from "@/lib/labels";
import { StatusFilter } from "../Offers";

const DOC_STATUSES = ["PENDING", "APPROVED", "REJECTED"];
const REVIEW_STATUSES = ["PUBLISHED", "UNPUBLISHED"];
const papersQuery = (status, page = "1") => ({ queryKey: ["providers", "docs", { status, page }], queryFn: () => api.providers.list({ doc_status: status, page, sort: "newest" }) });

/* ── Provider papers ─────────────────────────────────── */

export function Verification() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "PENDING";
  const page = params.get("page") ?? "1";
  const openId = params.get("open");
  const update = (next) => setParams((prev) => { const p = new URLSearchParams(prev); Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k))); return p; }, { replace: true });
  const query = useQuery({ ...papersQuery(status, page), placeholderData: keepWhilePaging(papersQuery(status, page).queryKey) });
  usePrefetch(DOC_STATUSES.map((s) => papersQuery(s)));
  useTitle(t("Verification", "التوثيق"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Verification", "التوثيق")} intro={t("Check papers before professionals can make offers.", "راجع الأوراق قبل أن يتمكن مقدمو الخدمة من تقديم العروض.")} />
      <StatusFilter kind="docs" statuses={DOC_STATUSES} value={status} onChange={(v) => update({ status: v, page: "" })} all={false} />
      <Loadable query={query} skeleton={<VerificationListSkeleton />} empty={<Empty title={t("Nothing to review here", "لا يوجد ما يحتاج مراجعة")} />}>
        {(data) => (
          <>
            <Rows>
              {data.items.map((p) => (
                <li key={p.u_id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7">
                  <div className="min-w-0"><ProviderLine provider={p} /><div className="mt-3 flex flex-wrap gap-2">{p.trades.map((code) => <Trade key={code} code={code} />)}</div></div>
                  <Button size="sm" variant="soft" onClick={() => update({ open: p.u_id })}>{t("Review papers", "مراجعة الأوراق")}</Button>
                </li>
              ))}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => update({ page: String(p) })} />
          </>
        )}
      </Loadable>
      <Dialog open={Boolean(openId)} onClose={() => update({ open: "" })} title={t("Review papers", "مراجعة الأوراق")}>
        {openId && <Papers providerId={openId} onDone={() => update({ open: "" })} />}
      </Dialog>
    </div>
  );
}

function Papers({ providerId, onDone }) {
  const { t, lang } = useLang();
  const [viewing, setViewing] = useState(null);
  const provider = useQuery({ queryKey: ["providers", providerId], queryFn: () => api.providers.get(providerId) });
  const docs = useQuery({ queryKey: ["docs", providerId], queryFn: () => api.providers.docs(providerId) });
  const view = useAction(
    async (start) => {
      const urls = await protectedFiles(docs.data.map((d) => `/providers/${providerId}/docs/${d.id}/file`));
      return { start, photos: docs.data.map((d, i) => ({ id: d.id, url: urls[i], alt: t(`Paper ${i + 1}`, `مستند ${i + 1}`) })) };
    },
    { onSuccess: setViewing }
  );
  const decide = useAction((status) => api.providers.setDocStatus(providerId, status), { success: t("Decision saved", "تم حفظ القرار"), onSuccess: onDone });
  return (
    <Loadable query={provider} skeleton={<PapersSkeleton />}>
      {({ provider: p }) => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><Link to={`/providers/${providerId}`}><ProviderLine provider={p} /></Link><Status value={p.doc_status} kind="docs" /></div>
          <p className="text-ink-2" dir="auto">{p.description}</p>
          <Loadable query={docs} skeleton={<DocsListSkeleton />} isEmpty={(d) => d.length === 0} empty={<p className="rounded-2xl bg-sand px-5 py-4">{t("No papers uploaded yet.", "لم تُرفع أي أوراق بعد.")}</p>}>
            {(list) => (
              <ul className="divide-y divide-line rounded-2xl bg-paper ring-1 ring-line">
                {list.map((doc, i) => <li key={doc.id} className="flex items-center gap-3 px-4 py-3"><FileText size={18} strokeWidth={1.6} className="text-clay" aria-hidden="true" /><span className="flex-1">{t(`Paper ${i + 1}`, `مستند ${i + 1}`)}<span className="block text-sm text-ink-3">{date(doc.uploaded_at, lang)}</span></span><Button size="sm" variant="quiet" onClick={() => view.mutate(i)}>{t("Open", "فتح")}</Button></li>)}
              </ul>
            )}
          </Loadable>
          {viewing && <PhotoViewer {...viewing} onClose={() => setViewing(null)} />}
          <div className="flex justify-end gap-2">
            {p.doc_status !== "REJECTED" && <Button variant="danger" busy={decide.isPending && decide.variables === "REJECTED"} onClick={() => decide.mutate("REJECTED")}>{p.doc_status === "APPROVED" ? t("Remove approval", "إلغاء التوثيق") : t("Reject", "رفض")}</Button>}
            {p.doc_status !== "APPROVED" && <Button busy={decide.isPending && decide.variables === "APPROVED"} onClick={() => decide.mutate("APPROVED")}>{t("Approve", "موافقة")}</Button>}
          </div>
        </div>
      )}
    </Loadable>
  );
}

/* ── Users ───────────────────────────────────────────── */

// The same moves the backend allows
const NEXT = { ACTIVE: ["SUSPENDED", "BANNED"], SUSPENDED: ["ACTIVE", "BANNED"], BANNED: ["ACTIVE"] };

export function UsersPage() {
  const { t, lang } = useLang();
  const { user: me } = useAuth();
  const { filters, setFilter } = useFilters();
  const [confirm, setConfirm] = useState(null);
  const query = useQuery({ queryKey: ["users", filters], queryFn: () => api.users.list(filters), placeholderData: keepWhilePaging(["users", filters]) });
  const change = useAction(({ id, status }) => api.users.setStatus(id, status), { success: t("Account updated", "تم تحديث الحساب"), onSuccess: () => setConfirm(null) });
  useTitle(t("Users", "المستخدمون"));
  const LABEL = {
    ACTIVE: [t("Reactivate", "إعادة تفعيل"), t("They can log in and use Shatably again.", "سيتمكن من تسجيل الدخول واستخدام شطبلي مرة أخرى.")],
    SUSPENDED: [t("Suspend", "إيقاف مؤقت"), t("They're logged out and can't log in until reactivated.", "سيتم تسجيل خروجه ولن يتمكن من الدخول حتى إعادة التفعيل.")],
    BANNED: [t("Ban", "حظر"), t("They're logged out and lose access.", "سيتم تسجيل خروجه ويفقد الوصول للمنصة.")],
  };
  return (
    <div className="max-w-5xl">
      <PageHead title={t("Users", "المستخدمون")} />
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <SearchBox className="min-w-56 flex-1" value={filters.q} onChange={(v) => setFilter("q", v)} placeholder={t("Name, email or phone", "الاسم أو البريد أو الهاتف")} />
        <select aria-label={t("Role", "الدور")} className="control !w-auto" value={filters.role ?? ""} onChange={(e) => setFilter("role", e.target.value)}>
          <option value="">{t("Every role", "كل الأدوار")}</option><option value="client">{t("Clients", "العملاء")}</option><option value="provider">{t("Professionals", "مقدمو الخدمة")}</option><option value="admin">{t("Admins", "المشرفون")}</option>
        </select>
        <select aria-label={t("Status", "الحالة")} className="control !w-auto" value={filters.status ?? ""} onChange={(e) => setFilter("status", e.target.value)}>
          <option value="">{t("Any status", "كل الحالات")}</option><option value="ACTIVE">{t("Active", "نشط")}</option><option value="SUSPENDED">{t("Suspended", "موقوف")}</option><option value="BANNED">{t("Banned", "محظور")}</option>
        </select>
      </div>
      <Loadable query={query} skeleton={<UsersListSkeleton />} empty={<Empty title={t("No one matches", "لا توجد نتائج")} />}>
        {(data) => (
          <>
            <Rows>
              {data.items.map((u) => {
                const locked = u.u_id === me.u_id || (u.role === "admin" && me.admin_role !== "SUPER_ADMIN");
                return (
                  <li key={u.u_id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-7">
                    <Avatar name={personName(u)} seed={u.u_id} />
                    <div className="min-w-0 flex-1 basis-52">
                      <p className="truncate font-medium" dir="auto">{u.role === "provider" ? <Link to={`/providers/${u.u_id}`} viewTransition className="hover:text-clay">{personName(u)}</Link> : personName(u)}</p>
                      <p className="truncate text-sm text-ink-2"><bdi>{u.email}</bdi></p>
                      <p className="text-sm text-ink-3">{roleLabel(u, t)}{t(", ", "، ")}{t("joined", "انضم")} {date(u.created_at, lang)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Status value={u.status} />
                      {!locked && NEXT[u.status].map((status) => <Button key={status} size="sm" variant="plain" onClick={() => setConfirm({ title: `${LABEL[status][0]}: ${personName(u)}`, body: LABEL[status][1], action: LABEL[status][0], danger: status !== "ACTIVE", run: () => change.mutate({ id: u.u_id, status }) })}>{LABEL[status][0]}</Button>)}
                    </div>
                  </li>
                );
              })}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={change.isPending} />
    </div>
  );
}

/* ── Reviews ─────────────────────────────────────────── */

export function ReviewsPage() {
  const { t, lang } = useLang();
  const { filters, setFilter } = useFilters();
  const query = useQuery({ queryKey: ["reviews", filters], queryFn: () => api.reviews.list(filters), placeholderData: keepWhilePaging(["reviews", filters]) });
  usePrefetch(tabQueries("reviews", api.reviews.list, filters, ["", ...REVIEW_STATUSES]));
  const change = useAction(({ id, status }) => api.reviews.setStatus(id, status), { success: t("Review updated", "تم تحديث التقييم") });
  useTitle(t("Reviews", "التقييمات"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Reviews", "التقييمات")} intro={t("Hidden reviews don't count toward a professional's rating.", "التقييمات المخفية لا تُحتسب في تقييم مقدم الخدمة.")} />
      <StatusFilter statuses={REVIEW_STATUSES} value={filters.status} onChange={(v) => setFilter("status", v)} />
      <Loadable query={query} skeleton={<AdminReviewsSkeleton />} empty={<Empty title={t("No reviews here", "لا توجد تقييمات هنا")} />}>
        {(data) => (
          <>
            <div className="stagger space-y-4">
              {data.items.map((r) => (
                <Panel as="article" key={r.r_id}>
                  <div className="flex flex-wrap items-center justify-between gap-3"><Rating value={r.rating} /><Status value={r.status} /></div>
                  <p className="mt-3" dir="auto">{r.comment ?? <span className="text-ink-3">{t("No comment", "بدون تعليق")}</span>}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-2">
                    <span><bdi>{r.author.name}</bdi>{t(", ", "، ")}<Link to={`/contracts/${r.contract_id}`} viewTransition className="text-clay hover:underline" dir="auto">{r.post.title}</Link>{t(", ", "، ")}{date(r.created_at, lang)}</span>
                    {r.permissions.allowedStatuses.map((status) => <Button key={status} size="sm" variant="quiet" busy={change.isPending && change.variables.id === r.r_id} onClick={() => change.mutate({ id: r.r_id, status })}>{status === "PUBLISHED" ? t("Show review", "إظهار التقييم") : t("Hide review", "إخفاء التقييم")}</Button>)}
                  </div>
                </Panel>
              ))}
            </div>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
    </div>
  );
}

/* ── Admin team (super admins) ───────────────────────── */

export function TeamPage() {
  const { t, lang } = useLang();
  const { user: me } = useAuth();
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const query = useQuery({ queryKey: ["admins"], queryFn: api.admin.admins });
  const setRole = useAction(({ id, role }) => api.admin.setRole(id, role), { success: t("Role changed", "تم تغيير الدور"), onSuccess: () => setConfirm(null) });
  const remove = useAction((id) => api.admin.deleteAdmin(id), { success: t("Admin deleted", "تم حذف المشرف"), onSuccess: () => setConfirm(null) });
  useTitle(t("Admin team", "فريق الإدارة"));
  const roleName = (role) => (role === "SUPER_ADMIN" ? t("Super admin", "مدير عام") : t("Moderator", "مشرف"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Admin team", "فريق الإدارة")} intro={t("Moderators handle papers, payments, users and reviews. Super admins also see finances and manage this team.", "المشرفون يراجعون الأوراق والمدفوعات والمستخدمين والتقييمات. المدير العام يرى أيضًا الماليات ويدير هذا الفريق.")} action={<Button onClick={() => setAdding(true)}><Plus size={18} />{t("Add admin", "أضف مشرفًا")}</Button>} />
      <Loadable query={query} skeleton={<TeamListSkeleton />}>
        {(admins) => (
          <Rows>
            {admins.map((a) => {
              const next = a.role === "SUPER_ADMIN" ? "MODERATOR" : "SUPER_ADMIN";
              return (
                <li key={a.u_id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-7">
                  <Avatar name={personName(a)} seed={a.u_id} />
                  <div className="min-w-0 flex-1 basis-52"><p className="font-medium" dir="auto">{personName(a)}{a.u_id === me.u_id && <span className="font-normal text-ink-3"> ({t("you", "أنت")})</span>}</p><p className="truncate text-sm text-ink-2"><bdi>{a.email}</bdi></p><p className="text-sm text-ink-3">{t("Since", "منذ")} {date(a.created_at, lang)}</p></div>
                  <Tag tone={a.role === "SUPER_ADMIN" ? "honey" : "mist"}>{roleName(a.role)}</Tag>
                  {a.status !== "ACTIVE" && <Status value={a.status} />}
                  {a.u_id !== me.u_id && <Button size="sm" variant="plain" onClick={() => setConfirm({ title: t(`Make ${personName(a)} a ${roleName(next).toLowerCase()}?`, `تغيير دور ${personName(a)} إلى ${roleName(next)}؟`), body: next === "SUPER_ADMIN" ? t("They'll see finances and can manage this team.", "سيتمكن من رؤية الماليات وإدارة هذا الفريق.") : t("They'll lose access to finances and this team.", "سيفقد الوصول إلى الماليات وإدارة الفريق."), action: t("Change role", "تغيير الدور"), run: () => setRole.mutate({ id: a.u_id, role: next }) })}>{t("Change role", "تغيير الدور")}</Button>}
                  {a.u_id !== me.u_id && <Button size="sm" variant="danger" onClick={() => setConfirm({ title: t(`Delete ${personName(a)}?`, `حذف ${personName(a)}؟`), body: t("Their account is deleted for good and they lose access right away. Providers and payments they approved stay approved.", "سيُحذف الحساب نهائيًا ويفقد صاحبه الوصول فورًا. مقدمو الخدمة والمدفوعات التي وافق عليها تبقى معتمدة."), action: t("Delete admin", "حذف المشرف"), danger: true, run: () => remove.mutate(a.u_id) })}>{t("Delete", "حذف")}</Button>}
                </li>
              );
            })}
          </Rows>
        )}
      </Loadable>
      <Dialog open={adding} onClose={() => setAdding(false)} title={t("Add an admin", "أضف مشرفًا")} wide><AdminForm onDone={() => setAdding(false)} /></Dialog>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={setRole.isPending || remove.isPending} />
    </div>
  );
}

function AdminForm({ onDone }) {
  const { t } = useLang();
  const form = useForm({ fname: "", lname: "", email: "", phone_num: "", city: "Cairo", role: "MODERATOR", password: "" });
  const save = useAction(() => api.admin.createAdmin(form.values), { success: t("Admin added", "تمت إضافة المشرف"), onSuccess: onDone, onError: form.takeErrors });
  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="grid gap-5 sm:grid-cols-2">
      <Input label={t("First name", "الاسم الأول")} required maxLength={50} {...form.bind("fname")} />
      <Input label={t("Last name", "اسم العائلة")} required maxLength={50} {...form.bind("lname")} />
      <Input label={t("Email", "البريد الإلكتروني")} type="email" dir="ltr" autoComplete="off" required {...form.bind("email")} />
      <PhoneInput required {...form.bind("phone_num")} />
      <Select label={t("City", "المحافظة")} {...form.bind("city")}>{CITIES.map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}</Select>
      <Select label={t("Role", "الدور")} {...form.bind("role")}><option value="MODERATOR">{t("Moderator", "مشرف")}</option><option value="SUPER_ADMIN">{t("Super admin", "مدير عام")}</option></Select>
      <Input label={t("Temporary password", "كلمة مرور مؤقتة")} type="password" autoComplete="new-password" dir="ltr" minLength={8} maxLength={128} hint={t("Ask them to change it after logging in", "اطلب منه تغييرها بعد تسجيل الدخول")} required className="sm:col-span-2" {...form.bind("password")} />
      <div className="flex justify-end sm:col-span-2"><Button type="submit" busy={save.isPending}>{t("Add admin", "إضافة المشرف")}</Button></div>
    </form>
  );
}
