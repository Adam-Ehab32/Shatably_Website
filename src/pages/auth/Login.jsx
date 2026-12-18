import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button, Input, Notice } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { errorText } from "@/lib/errors";
import { useForm, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import AuthLayout, { textLink } from "./AuthLayout";

export default function Login() {
  const { t } = useLang();
  const { login } = useAuth();
  const { state } = useLocation();
  const form = useForm({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useTitle(t("Log in", "تسجيل الدخول"));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Once signed in, the log-in page sends everyone to their own home (homeFor), never to the
      // page the last person left open
      await login(form.values);
    } catch (err) {
      if (!form.takeErrors(err)) setError(err);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={t("Welcome back", "أهلًا بعودتك")}
      footer={
        <>
          {t("New to Shatably?", "جديد على شطبلي؟")}{" "}
          <Link to="/register" viewTransition className={textLink}>{t("Create an account", "أنشئ حسابًا")}</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        {state?.notice && !error && <Notice tone="sage">{state.notice}</Notice>}
        {error && <div role="alert"><Notice tone="rose">{errorText(error, t)}</Notice></div>}
        <Input label={t("Email", "البريد الإلكتروني")} type="email" autoComplete="email" dir="ltr" required {...form.bind("email")} />
        <Input label={t("Password", "كلمة المرور")} type="password" autoComplete="current-password" dir="ltr" required {...form.bind("password")} />
        <Link to="/forgot-password" viewTransition className={`${textLink} inline-block text-sm`}>
          {t("Forgot your password?", "نسيت كلمة المرور؟")}
        </Link>
        <Button type="submit" busy={busy} className="w-full">{t("Log in", "تسجيل الدخول")}</Button>
      </form>
    </AuthLayout>
  );
}
