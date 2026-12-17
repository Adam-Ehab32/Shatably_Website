import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input, Notice } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useAction, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import AuthLayout, { textLink } from "./AuthLayout";

export function ForgotPassword() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const request = useAction(() => api.auth.requestReset(email.trim()));
  useTitle(t("Reset password", "إعادة تعيين كلمة المرور"));

  return (
    <AuthLayout
      title={t("Reset your password", "إعادة تعيين كلمة المرور")}
      intro={t("We'll email you a link to choose a new one.", "سنرسل إليك رابطًا لاختيار كلمة مرور جديدة.")}
      footer={<Link to="/login" viewTransition className={textLink}>{t("Back to log in", "العودة لتسجيل الدخول")}</Link>}
    >
      {request.isSuccess ? (
        <Notice tone="sage" title={t("Check your email", "راجع بريدك الإلكتروني")}>
          {t("If an account uses that address, the link is on its way.", "إذا كان هناك حساب بهذا البريد، فالرابط في الطريق إليك.")}
        </Notice>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); request.mutate(); }} className="space-y-5">
          <Input label={t("Email", "البريد الإلكتروني")} type="email" autoComplete="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" busy={request.isPending} className="w-full">{t("Send link", "أرسل الرابط")}</Button>
        </form>
      )}
    </AuthLayout>
  );
}

// The reset email links here: /reset-password?token=...
export function ResetPassword() {
  const { t } = useLang();
  const { endSession } = useAuth();
  const navigate = useNavigate();
  const token = useSearchParams()[0].get("token");
  const [password, setPassword] = useState("");
  const reset = useAction(() => api.auth.reset({ token, password }), {
    onSuccess: () => {
      endSession();
      navigate("/login", {
        state: { notice: t("Password changed. Log in with the new one.", "تم تغيير كلمة المرور. سجّل الدخول بالكلمة الجديدة.") },
      });
    },
  });
  useTitle(t("New password", "كلمة مرور جديدة"));

  return (
    <AuthLayout title={t("Choose a new password", "اختر كلمة مرور جديدة")}>
      {token ? (
        <form onSubmit={(e) => { e.preventDefault(); reset.mutate(); }} className="space-y-5">
          <Input label={t("New password", "كلمة المرور الجديدة")} type="password" autoComplete="new-password" dir="ltr" minLength={8} maxLength={128} hint={t("At least 8 characters", "8 أحرف على الأقل")} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" busy={reset.isPending} className="w-full">{t("Save password", "حفظ كلمة المرور")}</Button>
        </form>
      ) : (
        <Notice tone="rose" title={t("This link is incomplete", "الرابط غير مكتمل")}>
          <Link to="/forgot-password" className="underline">{t("Request a new link", "اطلب رابطًا جديدًا")}</Link>
        </Notice>
      )}
    </AuthLayout>
  );
}
