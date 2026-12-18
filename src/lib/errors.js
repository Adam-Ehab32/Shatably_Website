// Backend messages are English. Arabic readers get a translation for the ones they are likely to
// meet, then a general explanation for the status; English readers get the backend's own words.
const AR = [
  [/current password/i, "كلمة المرور الحالية غير صحيحة."],
  [/password is incorrect/i, "كلمة المرور غير صحيحة."],
  [/password to confirm account deletion/i, "اكتب كلمة المرور لتأكيد حذف الحساب."],
  [/delete your account while you have active contracts/i, "لا يمكنك حذف حسابك وعندك عقود جارية. يجب أن تكتمل أو تُنهى أولًا."],
  [/delete your account while payments/i, "لا يمكنك حذف حسابك وما زالت هناك دفعات مستحقة على عقودك."],
  [/invalid email or password/i, "البريد الإلكتروني أو كلمة المرور غير صحيحة."],
  [/account with this email already exists/i, "يوجد حساب بهذا البريد الإلكتروني. جرّب تسجيل الدخول."],
  [/account with this phone/i, "يوجد حساب بهذا الرقم."],
  [/valid Egyptian phone/i, "اكتب رقم موبايل مصري صحيح، مثل 01012345678."],
  [/not active/i, "هذا الحساب غير نشط. تواصل مع الدعم."],
  [/must be verified before you can apply/i, "يجب توثيق حسابك قبل تقديم العروض."],
  [/already applied/i, "تم تقديم عرض على هذا المشروع من قبل."],
  [/already been invited/i, "تمت دعوة مقدم الخدمة هذا من قبل."],
  [/no longer accepting/i, "هذا المشروع لم يعد يستقبل عروضًا."],
  [/changed by someone else/i, "تغيّرت الحالة للتو. حدّث الصفحة وحاول مرة أخرى."],
  [/reset token/i, "رابط إعادة التعيين غير صالح أو انتهت مدته. اطلب رابطًا جديدًا."],
  [/file is too large/i, "حجم الملف كبير. الحد الأقصى 5 ميجابايت للصور و10 للمستندات."],
  [/last active super admin/i, "لا يمكن تغيير أو حذف آخر مدير عام نشط."],
  [/delete your own admin/i, "لا يمكنك حذف حسابك الإداري."],
  [/Hourly rate must be (at least|at most)/i, "سعر الساعة يجب أن يكون بين 100 و10,000 ج.م."],
  [/Budget must be (at least|at most)/i, "الميزانية يجب أن تكون بين 500 و500,000 ج.م."],
  [/Bid must be (at least|at most)/i, "سعر العرض يجب أن يكون بين 500 و500,000 ج.م."],
  [/Milestone amount must be/i, "سعر المرحلة يجب ألا يتجاوز 500,000 ج.م."],
  [/Report too large/i, "التقرير كبير جدًا. اختر فترة أقصر."],
  [/too long/i, "إحدى القيم المدخلة أطول من المسموح."],
  [/out of the allowed range/i, "إحدى القيم المدخلة خارج النطاق المسموح."],
];

export function errorText(err, t) {
  const message = err?.message ?? "";
  const en = () => {
    if (err?.status === 0) return "Can't reach Shatably. Check your connection and try again.";
    if (!err?.status || err.status >= 500) return "Something went wrong on our side. Try again in a moment.";
    return message || "That didn't go through. Try again.";
  };
  const ar = () => {
    const known = AR.find(([pattern]) => pattern.test(message));
    if (known) return known[1];
    if (err?.status === 0) return "تعذّر الاتصال بشطبلي. تحقق من الإنترنت وحاول مرة أخرى.";
    if (err?.status === 400) return "راجع البيانات المدخلة وحاول مرة أخرى.";
    if (err?.status === 401) return "سجّل الدخول للمتابعة.";
    if (err?.status === 403) return "هذا الإجراء غير متاح لحسابك.";
    if (err?.status === 404) return "هذا العنصر غير موجود أو غير متاح لك.";
    if (err?.status === 409) return "لا يمكن تنفيذ هذا الإجراء في الحالة الحالية. حدّث الصفحة.";
    return "حدث خطأ لدينا. حاول مرة أخرى بعد قليل.";
  };
  return t(en(), ar());
}
