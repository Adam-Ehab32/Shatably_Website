import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Dialog, FileDrop, Input, Notice, PageHead, Panel, PhoneInput, Segmented, Select, Status, Textarea, TradePicker } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, dayInput, LIMITS } from "@/lib/format";
import { errorText } from "@/lib/errors";
import { useAction, useForm, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { CITIES } from "@/lib/labels";

// Send only what changed: the API rejects empty updates and re-checks email and phone for conflicts
const changed = (values, original) => Object.fromEntries(Object.entries(values).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(original[k])));

export default function Settings() {
  const { user } = useAuth();
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const tabs = [
    ["account", t("Account", "الحساب")],
    ...(user.role === "provider" ? [["work", t("Work profile", "ملف العمل")], ["verification", t("Verification", "التوثيق")]] : []),
    ["password", t("Password", "كلمة المرور")],
  ];
  const tab = tabs.some(([key]) => key === params.get("tab")) ? params.get("tab") : "account";
  useTitle(t("Settings", "الإعدادات"));
  return (
    <div className="max-w-3xl">
      <PageHead title={t("Settings", "الإعدادات")} />
      <Segmented className="mb-8" label={t("Section", "القسم")} value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} options={tabs} />
      <div key={tab} className="animate-rise">
        {tab === "account" && <Account />}
        {tab === "account" && user.role !== "admin" && <DeleteAccount />}
        {tab === "work" && <Work />}
        {tab === "verification" && <Verification />}
        {tab === "password" && <Password />}
      </div>
    </div>
  );
}

function Account() {
  const { user, setUser } = useAuth();
  const { t } = useLang();
  const original = Object.fromEntries(["fname", "lname", "email", "phone_num", "city", "area", "street"].map((k) => [k, user[k] ?? ""]));
  const form = useForm(original);
  const diff = changed(form.values, original);
  const save = useAction(() => api.users.updateMe(diff), { success: t("Changes saved", "تم حفظ التعديلات"), onSuccess: setUser, onError: form.takeErrors });
  const listed = CITIES.some(([en]) => en === form.values.city);
  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <Panel className="grid gap-5 sm:grid-cols-2">
        <Input label={t("First name", "الاسم الأول")} required maxLength={50} {...form.bind("fname")} />
        <Input label={t("Last name", "اسم العائلة")} required maxLength={50} {...form.bind("lname")} />
        <Input label={t("Email", "البريد الإلكتروني")} type="email" dir="ltr" required {...form.bind("email")} />
        <PhoneInput saved={original.phone_num} required {...form.bind("phone_num")} />
        <Select label={t("City", "المحافظة")} {...form.bind("city")}>
          {!listed && <option value={form.values.city}>{form.values.city}</option>}
          {CITIES.map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
        </Select>
        <Input label={t("Area", "المنطقة")} optional maxLength={100} {...form.bind("area")} />
        <Input label={t("Street", "الشارع")} optional maxLength={200} className="sm:col-span-2" {...form.bind("street")} />
      </Panel>
      <div className="mt-6 flex justify-end"><Button type="submit" disabled={!Object.keys(diff).length} busy={save.isPending}>{t("Save changes", "حفظ التعديلات")}</Button></div>
    </form>
  );
}

// Hard delete: the API refuses (409) while a contract is active or a payment isn't settled yet
function DeleteAccount() {
  const { endSession } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState("");
  const form = useForm({ password: "" });
  const close = () => { setOpen(false); setBlocked(""); form.set("password", ""); };
  const remove = useAction(() => api.users.deleteMe(form.values.password), {
    onSuccess: () => {
      navigate("/login", { replace: true, state: { notice: t("Your account and everything in it were deleted.", "تم حذف حسابك وكل بياناته.") } });
      endSession();
    },
    onError: (err) => {
      if (err.status === 401 && /password/i.test(err.message)) return form.setErrors({ password: errorText(err, t) }), true;
      if (err.status === 409) return setBlocked(errorText(err, t)), true;
      return form.takeErrors(err);
    },
  });
  return (
    <>
      <Panel className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-rose-soft">
        <div className="max-w-md">
          <h2 className="text-lg">{t("Delete your account", "حذف حسابك")}</h2>
          <p className="text-sm text-ink-2">{t("Your profile, jobs, offers, contracts, chats and files are removed for good. You can't do this while a contract is active or a payment is still due.", "سيتم حذف ملفك ومشاريعك وعروضك وعقودك ومحادثاتك وملفاتك نهائيًا. لا يمكن ذلك أثناء وجود عقد جارٍ أو دفعة مستحقة.")}</p>
        </div>
        <Button variant="danger" onClick={() => setOpen(true)}>{t("Delete account", "حذف الحساب")}</Button>
      </Panel>
      <Dialog open={open} onClose={close} title={t("Delete your account?", "حذف حسابك؟")}>
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); setBlocked(""); remove.mutate(); }}>
          <p className="text-ink-2">{t("This can't be undone. Type your password to confirm.", "لا يمكن التراجع عن ذلك. اكتب كلمة المرور للتأكيد.")}</p>
          {blocked && <Notice tone="rose">{blocked}</Notice>}
          <Input label={t("Password", "كلمة المرور")} type="password" autoComplete="current-password" dir="ltr" required {...form.bind("password")} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="plain" onClick={close}>{t("Cancel", "إلغاء")}</Button>
            <Button type="submit" variant="danger" disabled={!form.values.password} busy={remove.isPending}>{t("Delete forever", "حذف نهائي")}</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

function Work() {
  const { user, reload } = useAuth();
  const { t } = useLang();
  const p = user.provider;
  const isWorker = p.provider_type === "worker";
  const original = {
    description: p.description ?? "",
    trades: p.trades,
    ...(isWorker
      ? { hourly_rate: p.hourly_rate ?? "", availability: p.availability ?? "", experience: p.experience ?? "" }
      : { name: p.name ?? "", rep_title: p.rep_title ?? "", found_at: p.found_at?.slice(0, 10) ?? "" }),
  };
  const form = useForm(original);
  const diff = changed(form.values, original);
  if (diff.found_at === "") delete diff.found_at; // the API can't clear this date
  const save = useAction(() => api.providers.updateMe(diff), { success: t("Changes saved", "تم حفظ التعديلات"), onSuccess: reload, onError: form.takeErrors });
  const submit = (e) => {
    e.preventDefault();
    if (!form.values.trades.length) return form.setErrors({ trades: t("Choose at least one trade", "اختر تخصصًا واحدًا على الأقل") });
    save.mutate();
  };
  return (
    <form onSubmit={submit}>
      <Panel className="space-y-6">
        <Textarea label={t("About you", "نبذة عنك")} required rows={5} maxLength={2000} {...form.bind("description")} />
        <div><p className="mb-3 text-sm font-medium">{t("Trades", "التخصصات")}</p><TradePicker value={form.values.trades} onChange={(v) => form.set("trades", v)} error={form.errors.trades} /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          {isWorker ? (
            <>
              <Input label={t("Hourly rate (EGP)", "سعر الساعة (ج.م)")} type="number" min={LIMITS.HOURLY_RATE_MIN} max={LIMITS.HOURLY_RATE_MAX} step="0.01" dir="ltr" hint={t("Between 100 and 10,000", "بين 100 و10,000")} required {...form.bind("hourly_rate")} />
              <Input label={t("Availability", "مواعيد العمل")} optional maxLength={200} {...form.bind("availability")} />
              <Textarea label={t("Experience", "الخبرة")} optional rows={3} maxLength={2000} className="sm:col-span-2" {...form.bind("experience")} />
            </>
          ) : (
            <>
              <Input label={t("Company name", "اسم الشركة")} required maxLength={150} {...form.bind("name")} />
              <Input label={t("Your title", "منصبك")} optional maxLength={100} {...form.bind("rep_title")} />
              <Input label={t("Founded on", "تاريخ التأسيس")} optional type="date" max={dayInput()} {...form.bind("found_at")} />
            </>
          )}
        </div>
      </Panel>
      <div className="mt-6 flex justify-end"><Button type="submit" disabled={!Object.keys(diff).length} busy={save.isPending}>{t("Save changes", "حفظ التعديلات")}</Button></div>
    </form>
  );
}

function Verification() {
  const { user, reload } = useAuth();
  const { t, lang } = useLang();
  const [files, setFiles] = useState([]);
  // The API doesn't list a provider's own papers, so only this visit's uploads can be shown or removed
  const [sent, setSent] = useState([]);
  const status = user.provider.doc_status;
  const upload = useAction(() => api.providers.uploadDocs(files), {
    success: t("Papers sent for review", "تم إرسال الأوراق للمراجعة"),
    onSuccess: (docs) => { setSent((s) => [...docs.map((d, i) => ({ ...d, name: files[i]?.name })), ...s]); setFiles([]); reload(); },
  });
  const remove = useAction((id) => api.providers.deleteDoc(id), { success: t("Paper removed", "تم حذف المستند"), onSuccess: (_, id) => setSent((s) => s.filter((d) => d.id !== id)) });
  const TEXT = {
    APPROVED: t("Your papers are approved. Clients can find you, and you can make offers.", "تمت الموافقة على أوراقك. يمكن للعملاء العثور عليك، ويمكنك تقديم العروض."),
    PENDING: t("Upload your national ID, plus the commercial register if you're a company. If you already have, our team is looking at them.", "ارفع البطاقة الشخصية، والسجل التجاري إن كنت شركة. إذا رفعتها بالفعل، ففريقنا يراجعها الآن."),
    REJECTED: t("Your papers weren't accepted. Upload clear, current copies and we'll look again.", "لم يتم قبول أوراقك. ارفع نسخًا واضحة وسارية وسنراجعها مرة أخرى."),
  };
  return (
    <Panel className="space-y-6">
      <div className="flex flex-wrap items-center gap-3"><h2 className="text-lg">{t("Your papers", "أوراقك")}</h2><Status value={status} kind="docs" /></div>
      <p className="text-ink-2">{TEXT[status]}</p>
      {status !== "APPROVED" && (
        <>
          <FileDrop files={files} onChange={setFiles} max={5} maxMb={10} accept="image/jpeg,image/png,image/webp,application/pdf" label={t("Choose your papers", "اختر أوراقك")} />
          <Button disabled={!files.length} busy={upload.isPending} onClick={() => upload.mutate()}>{t("Send for review", "إرسال للمراجعة")}</Button>
        </>
      )}
      {sent.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {sent.map((d) => <li key={d.id} className="flex items-center justify-between gap-3 py-3"><span className="min-w-0"><span className="block truncate" dir="auto">{d.name}</span><span className="text-sm text-ink-3">{date(d.uploaded_at, lang)}</span></span><Button size="sm" variant="plain" onClick={() => remove.mutate(d.id)}>{t("Remove", "حذف")}</Button></li>)}
        </ul>
      )}
    </Panel>
  );
}

function Password() {
  const { endSession } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const form = useForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const save = useAction(() => api.auth.changePassword(form.values), {
    onSuccess: () => {
      navigate("/login", { state: { notice: t("Password changed. Log in with the new one.", "تم تغيير كلمة المرور. سجّل الدخول بالكلمة الجديدة.") } });
      endSession();
    },
    onError: form.takeErrors,
  });
  const submit = (e) => {
    e.preventDefault();
    if (form.values.newPassword !== form.values.confirmPassword) return form.setErrors({ confirmPassword: t("The two passwords don't match", "كلمتا المرور غير متطابقتين") });
    save.mutate();
  };
  return (
    <form onSubmit={submit}>
      <Panel className="space-y-5">
        <Notice tone="mist">{t("You'll be logged out everywhere and asked to log in again.", "سيتم تسجيل خروجك من كل الأجهزة، ثم تسجّل الدخول من جديد.")}</Notice>
        <Input label={t("Current password", "كلمة المرور الحالية")} type="password" autoComplete="current-password" dir="ltr" required {...form.bind("oldPassword")} />
        <Input label={t("New password", "كلمة المرور الجديدة")} type="password" autoComplete="new-password" dir="ltr" minLength={8} maxLength={128} hint={t("At least 8 characters", "8 أحرف على الأقل")} required {...form.bind("newPassword")} />
        <Input label={t("New password again", "أعد كتابة كلمة المرور الجديدة")} type="password" autoComplete="new-password" dir="ltr" required {...form.bind("confirmPassword")} />
      </Panel>
      <div className="mt-6 flex justify-end"><Button type="submit" busy={save.isPending}>{t("Change password", "تغيير كلمة المرور")}</Button></div>
    </form>
  );
}
