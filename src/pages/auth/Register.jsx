import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input, Notice, PhoneInput, Segmented, Select, Textarea, TradePicker } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { errorText } from "@/lib/errors";
import { dayInput } from "@/lib/format";
import { useForm, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { CITIES } from "@/lib/labels";
import AuthLayout, { textLink } from "./AuthLayout";

const PROFILE = ["fname", "lname", "email", "phone_num", "city", "area", "password"];
const BY_TYPE = {
  worker: ["description", "trades", "hourly_rate", "availability", "experience"],
  contracting_company: ["description", "trades", "name", "rep_title", "found_at"],
};
const filled = (values, names) =>
  Object.fromEntries(names.map((name) => [name, values[name]]).filter(([, value]) => value !== ""));

export default function Register() {
  const { t, lang } = useLang();
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const kind = params.get("as") === "provider" ? "provider" : "client";
  const [type, setType] = useState("worker");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const form = useForm({
    fname: "", lname: "", email: "", phone_num: "", city: "Cairo", area: "", password: "",
    description: "", trades: [],
    hourly_rate: "", availability: "", experience: "",
    name: "", rep_title: "", found_at: "",
  });
  useTitle(t("Create an account", "إنشاء حساب"));

  const submit = async (e) => {
    e.preventDefault();
    if (kind === "provider" && form.values.trades.length === 0) {
      form.setErrors({ trades: t("Choose at least one trade", "اختر تخصصًا واحدًا على الأقل") });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signup(kind, {
        ...filled(form.values, PROFILE),
        preferred_lang: lang,
        ...(kind === "provider" ? { provider_type: type, ...filled(form.values, BY_TYPE[type]) } : {}),
      });
      navigate("/home", { replace: true, viewTransition: true });
    } catch (err) {
      if (!form.takeErrors(err)) {
        setError(err);
        window.scrollTo({ top: 0 });
      }
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      wide
      title={t("Create your account", "أنشئ حسابك")}
      footer={
        <>
          {t("Already have an account?", "لديك حساب بالفعل؟")}{" "}
          <Link to="/login" viewTransition className={textLink}>{t("Log in", "سجّل الدخول")}</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-8">
        {error && <div role="alert"><Notice tone="rose">{errorText(error, t)}</Notice></div>}
        <Segmented
          label={t("Account type", "نوع الحساب")}
          value={kind}
          onChange={(next) => setParams(next === "provider" ? { as: next } : {}, { replace: true })}
          options={[["client", t("I need work done", "أحتاج تنفيذ أعمال")], ["provider", t("I'm a professional", "أنا مقدم خدمة")]]}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input label={t("First name", "الاسم الأول")} autoComplete="given-name" required maxLength={50} {...form.bind("fname")} />
          <Input label={t("Last name", "اسم العائلة")} autoComplete="family-name" required maxLength={50} {...form.bind("lname")} />
          <Input label={t("Email", "البريد الإلكتروني")} type="email" autoComplete="email" dir="ltr" required {...form.bind("email")} />
          <PhoneInput autoComplete="tel" required {...form.bind("phone_num")} />
          <Select label={t("City", "المحافظة")} {...form.bind("city")}>
            {CITIES.map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
          </Select>
          <Input label={t("Area", "المنطقة")} optional maxLength={100} {...form.bind("area")} />
          <Input label={t("Password", "كلمة المرور")} type="password" autoComplete="new-password" dir="ltr" minLength={8} maxLength={128} hint={t("At least 8 characters", "8 أحرف على الأقل")} required className="sm:col-span-2" {...form.bind("password")} />
        </div>

        {kind === "provider" && (
          <div className="animate-rise space-y-6 border-t border-line pt-8">
            <h2 className="text-xl">{t("Your work", "عملك")}</h2>
            <Segmented
              label={t("Professional type", "نوع مقدم الخدمة")}
              value={type}
              onChange={setType}
              options={[["worker", t("Independent", "فني مستقل")], ["contracting_company", t("Company", "شركة")]]}
            />
            <div>
              <p className="mb-3 text-sm font-medium">{t("Trades", "التخصصات")}</p>
              <TradePicker value={form.values.trades} onChange={(trades) => form.set("trades", trades)} error={form.errors.trades} />
            </div>
            <Textarea label={t("About you", "نبذة عنك")} hint={t("Clients see this on your profile", "يظهر للعملاء في صفحتك")} required maxLength={2000} {...form.bind("description")} />
            <div key={type} className="grid animate-fade gap-5 sm:grid-cols-2">
              {type === "worker" ? (
                <>
                  <Input label={t("Hourly rate (EGP)", "سعر الساعة (ج.م)")} type="number" min="1" step="0.01" dir="ltr" required {...form.bind("hourly_rate")} />
                  <Input label={t("Availability", "مواعيد العمل")} optional maxLength={200} {...form.bind("availability")} />
                  <Textarea label={t("Experience", "الخبرة")} optional rows={2} maxLength={2000} className="sm:col-span-2" {...form.bind("experience")} />
                </>
              ) : (
                <>
                  <Input label={t("Company name", "اسم الشركة")} required maxLength={150} {...form.bind("name")} />
                  <Input label={t("Your title", "منصبك")} optional maxLength={100} {...form.bind("rep_title")} />
                  <Input label={t("Founded on", "تاريخ التأسيس")} optional type="date" max={dayInput()} {...form.bind("found_at")} />
                </>
              )}
            </div>
          </div>
        )}
        <Button type="submit" busy={busy} className="w-full sm:w-auto sm:px-10">{t("Create account", "إنشاء الحساب")}</Button>
      </form>
    </AuthLayout>
  );
}
