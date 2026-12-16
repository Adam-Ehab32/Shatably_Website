import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";
import { TRADES } from "../constants/trades.js";
import { useLanguage } from "../context/LanguageContext.jsx";

export const EGYPT_GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Sharqia",
  "Dakahlia",
  "Gharbia",
  "Monufia",
  "Beheira",
  "Kafr El Sheikh",
  "Damietta",
  "Port Said",
  "Ismailia",
  "Suez",
  "Faiyum",
  "Beni Suef",
  "Minya",
  "Asyut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Red Sea",
  "South Sinai",
  "North Sinai",
  "Matrouh",
  "New Valley",
];

export default function RegisterPage() {
  const { signupClient, signupProvider } = useAuth();
  const navigate = useNavigate();

  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [accountKind, setAccountKind] = useState("client");
  const [providerType, setProviderType] = useState("worker");
  const [errorAlert, setErrorAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fname: "",
    lname: "",
    email: "",
    phone_num: "",
    password: "",
    city: "Cairo",
    area: "",
    street: "",
    preferred_lang: lang,
    description: "",
    trades: ["ELECTRICAL"],
    hourly_rate: "150",
    availability: "AVAILABLE",
    experience: "",
    name: "",
    rep_title: "",
    found_at: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleTrade = (tradeCode) => {
    setForm((prev) => {
      const exists = prev.trades.includes(tradeCode);
      if (exists && prev.trades.length === 1) return prev;
      return {
        ...prev,
        trades: exists
          ? prev.trades.filter((t) => t !== tradeCode)
          : [...prev.trades, tradeCode],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);

    if (accountKind === "provider") {
      if (!form.description.trim()) {
        setErrorAlert({
          title: isAr ? "بيانات ناقصة" : "Missing Details",
          cause: isAr
            ? "لم تقم بكتابة نبذة أو وصف للخدمات التي تقدمها."
            : "You have not entered a description of your services.",
          solution: isAr
            ? "اكتب وصفاً مختصراً لخبراتك وأعمالك في خانة الوصف ثم أعد الإرسال."
            : "Write a short description of your services and experience, then submit again.",
        });
        return;
      }

      if (!form.trades.length) {
        setErrorAlert({
          title: isAr ? "اختر تخصصاً واحداً على الأقل" : "Select a Trade",
          cause: isAr
            ? "حساب مقدم الخدمة يتطلب اختيار تخصص واحد على الأقل."
            : "A provider account requires selecting at least one trade.",
          solution: isAr
            ? "اضغط على تخصص واحد أو أكثر من قائمة التخصصات بالأسفل ثم أعد المحاولة."
            : "Select one or more trades from the list below, then try again.",
        });
        return;
      }

      if (providerType === "contracting_company" && !form.name.trim()) {
        setErrorAlert({
          title: isAr ? "اسم الشركة مطلوب" : "Company Name Required",
          cause: isAr
            ? "لم يتم إدخال اسم شركة المقاولات أو التشطيبات."
            : "The contracting company name was not provided.",
          solution: isAr
            ? "أدخل الاسم الرسمي للشركة في خانة اسم الشركة ثم أعد المحاولة."
            : "Enter the company name in the Company Name field, then try again.",
        });
        return;
      }
    }

    const base = {
      fname: form.fname.trim(),
      lname: form.lname.trim(),
      email: form.email.trim(),
      phone_num: form.phone_num.trim(),
      password: form.password,
      city: form.city.trim(),
      ...(form.area.trim() ? { area: form.area.trim() } : {}),
      ...(form.street.trim() ? { street: form.street.trim() } : {}),
      ...(form.preferred_lang ? { preferred_lang: form.preferred_lang } : {}),
    };

    try {
      setSubmitting(true);
      if (accountKind === "client") {
        await signupClient(base);
      } else {
        const providerPayload = {
          ...base,
          description: form.description.trim(),
          trades: form.trades,
          ...(providerType === "worker"
            ? {
                provider_type: "worker",
                hourly_rate: Number(form.hourly_rate),
                ...(form.availability.trim()
                  ? { availability: form.availability.trim() }
                  : {}),
                ...(form.experience.trim()
                  ? { experience: form.experience.trim() }
                  : {}),
              }
            : {
                provider_type: "contracting_company",
                name: form.name.trim(),
                ...(form.rep_title.trim() ? { rep_title: form.rep_title.trim() } : {}),
                ...(form.found_at ? { found_at: form.found_at } : {}),
              }),
        };
        await signupProvider(providerPayload);
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4">
      <section className="sh-card !p-7 space-y-6">
        <div className="space-y-3 border-b border-[#E2E0DC] pb-5">
          <BrandLogo />
          <div>
            <h1 className="text-xl font-bold text-[#374151] m-0">
              {isAr ? "إنشاء حساب جديد على شطبلي" : "Create Shatably Account"}
            </h1>
            <p className="text-xs text-[#6B7280] mt-1 mb-0">
              {isAr
                ? "سجّل كعميل لنشر مشاريع التشطيب، أو كمقدم خدمة (فني مستقل أو شركة مقاولات)."
                : "Register as a property client or a verified finishing provider (worker or contracting company)."}
            </p>
          </div>
        </div>

        {/* Account Kind Switcher */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setAccountKind("client")}
            className={`p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
              accountKind === "client"
                ? "bg-[#F5F1ED] border-[#8C6D53] text-[#374151]"
                : "bg-[#F7F6F3] border-[#E2E0DC] text-[#6B7280] hover:border-[#8C6D53]"
            }`}
          >
            <span className="block text-sm font-bold text-[#374151]">
              {isAr ? "حساب عميل / مالك عقار" : "Client Account"}
            </span>
            <span className="block text-xs mt-0.5">
              {isAr ? "نشر مشاريع وطلب عروض أسعار" : "Post finishing jobs & hire pros"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAccountKind("provider")}
            className={`p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
              accountKind === "provider"
                ? "bg-[#F5F1ED] border-[#8C6D53] text-[#374151]"
                : "bg-[#F7F6F3] border-[#E2E0DC] text-[#6B7280] hover:border-[#8C6D53]"
            }`}
          >
            <span className="block text-sm font-bold text-[#374151]">
              {isAr ? "حساب مقدم خدمة" : "Provider Account"}
            </span>
            <span className="block text-xs mt-0.5">
              {isAr ? "فني مستقل أو شركة مقاولات" : "Independent worker or company"}
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Base User Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "الاسم الأول" : "First Name"}
              </span>
              <input
                className="sh-input"
                name="fname"
                maxLength={50}
                value={form.fname}
                onChange={handleChange}
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "اسم العائلة" : "Last Name"}
              </span>
              <input
                className="sh-input"
                name="lname"
                maxLength={50}
                value={form.lname}
                onChange={handleChange}
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "البريد الإلكتروني" : "Email Address"}
              </span>
              <input
                type="email"
                className="sh-input"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "رقم الهاتف" : "Phone Number"}
              </span>
              <input
                type="tel"
                className="sh-input tabular-nums"
                name="phone_num"
                pattern="^\+?[0-9]{8,15}$"
                placeholder="01012345678"
                value={form.phone_num}
                onChange={handleChange}
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "كلمة المرور (8 أحرف على الأقل)" : "Password (min 8 chars)"}
              </span>
              <input
                type="password"
                className="sh-input"
                name="password"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={handleChange}
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "المحافظة / المدينة" : "City / Governorate"}
              </span>
              <select
                className="sh-select"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              >
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "المنطقة / الحي" : "Area"}
              </span>
              <input
                className="sh-input"
                name="area"
                maxLength={100}
                value={form.area}
                onChange={handleChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "الشارع" : "Street"}
              </span>
              <input
                className="sh-input"
                name="street"
                maxLength={200}
                value={form.street}
                onChange={handleChange}
              />
            </label>
          </div>

          {/* Provider Subtype Fields */}
          {accountKind === "provider" && (
            <div className="pt-4 border-t border-[#E2E0DC] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {isAr ? "نوع مقدم الخدمة" : "Provider Type"}
                  </span>
                  <select
                    className="sh-select"
                    value={providerType}
                    onChange={(e) => setProviderType(e.target.value)}
                  >
                    <option value="worker">
                      {isAr ? "فني / مقاول فردي" : "Independent Worker"}
                    </option>
                    <option value="contracting_company">
                      {isAr ? "شركة مقاولات وتشطيبات" : "Contracting Company"}
                    </option>
                  </select>
                </label>

                {providerType === "worker" ? (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "سعر الساعة التقديري (ج.م)" : "Hourly Rate (EGP)"}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="99999999.99"
                      className="sh-input tabular-nums"
                      name="hourly_rate"
                      value={form.hourly_rate}
                      onChange={handleChange}
                      required
                    />
                  </label>
                ) : (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "اسم الشركة الرسمي" : "Company Name"}
                    </span>
                    <input
                      className="sh-input"
                      name="name"
                      maxLength={150}
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </label>
                )}
              </div>

              {providerType === "worker" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "مواعيد العمل والتفرغ" : "Availability"}
                    </span>
                    <input
                      className="sh-input"
                      name="availability"
                      maxLength={200}
                      placeholder={isAr ? "طوال أيام الأسبوع 9 ص - 6 م" : "Weekdays 9am-6pm"}
                      value={form.availability}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "الخبرة السابقة" : "Experience"}
                    </span>
                    <input
                      className="sh-input"
                      name="experience"
                      maxLength={2000}
                      placeholder={isAr ? "8 سنوات في التشطيبات السكنية" : "8 years experience"}
                      value={form.experience}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "صفة ممثل الشركة" : "Representative Title"}
                    </span>
                    <input
                      className="sh-input"
                      name="rep_title"
                      maxLength={100}
                      placeholder={isAr ? "مدير المشروعات / المدير العام" : "Managing Director"}
                      value={form.rep_title}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {isAr ? "تاريخ تأسيس الشركة" : "Foundation Date"}
                    </span>
                    <input
                      type="date"
                      className="sh-input tabular-nums"
                      name="found_at"
                      value={form.found_at}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "نبذة عن الخدمات والأعمال" : "Description"}
                </span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  className="sh-textarea"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#4B5563]">
                  {isAr ? "التخصصات (اختر تخصصاً واحداً على الأقل)" : "Trades (select at least one)"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {TRADES.map((t) => {
                    const active = form.trades.includes(t.code);
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => toggleTrade(t.code)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#8C6D53] text-white border-[#8C6D53]"
                            : "bg-[#F7F6F3] text-[#4B5563] border-[#E2E0DC] hover:border-[#8C6D53]"
                        }`}
                      >
                        {isAr ? t.nameAr : t.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

          <div className="pt-3 border-t border-[#E2E0DC] flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="sh-btn sh-btn--bronze"
              disabled={submitting}
            >
              {submitting
                ? isAr
                  ? "جاري إنشاء الحساب..."
                  : "Creating account..."
                : isAr
                ? "إنشاء الحساب"
                : "Create Account"}
            </button>

            <span className="text-xs text-[#4B5563]">
              {isAr ? "لديك حساب بالفعل؟ " : "Already registered? "}
              <Link to="/login" className="font-bold text-[#8C6D53] hover:underline">
                {isAr ? "تسجيل الدخول" : "Sign in"}
              </Link>
            </span>
          </div>
        </form>
      </section>
    </div>
  );
}