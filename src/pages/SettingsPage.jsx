import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/apiClient.js";
import { API_CONFIG } from "../services/api.js";
import { providerService } from "../services/providerService.js";
import { authService } from "../services/authService.js";
import { ROLES, PROVIDER_TYPES, normalizeRole, getRoleDisplayLabel } from "../constants/roles.js";
import { USER_STATUSES, PROVIDER_DOC_STATUSES } from "../constants/statuses.js";
import { TRADES } from "../constants/trades.js";
import Badge from "../components/ui/Badge.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";
import { useLanguage } from "../context/LanguageContext.jsx";

function buildInitialForm(user) {
  const provider = user?.provider || {};
  return {
    // User profile fields (`PATCH /api/v1/users/me`)
    fname: user?.fname ?? "",
    lname: user?.lname ?? "",
    email: user?.email ?? "",
    phone_num: user?.phone_num ?? "",
    city: user?.city ?? "",
    area: user?.area ?? "",
    street: user?.street ?? "",
    preferred_lang: user?.preferred_lang ?? (document.documentElement.lang || "ar"),

    // Provider profile fields (`PATCH /api/v1/providers/me`)
    description: provider?.description ?? "",
    trades: Array.isArray(provider?.trades) ? provider.trades : [],
    hourly_rate: provider?.hourly_rate ?? "",
    availability: provider?.availability ?? "AVAILABLE",
    experience: provider?.experience ?? "",
    name: provider?.name ?? "",
    rep_title: provider?.rep_title ?? "",
    found_at: provider?.found_at ? String(provider.found_at).slice(0, 10) : "",
  };
}

export default function SettingsPage() {
  const { user, refreshMe } = useAuth();
  const { lang } = useLanguage();

  const role = normalizeRole(user);
  const isProvider = role === ROLES.PROVIDER;
  const providerType = user?.provider?.provider_type;
  const isWorker = isProvider && providerType === PROVIDER_TYPES.WORKER;
  const isCompany = isProvider && providerType === PROVIDER_TYPES.CONTRACTING_COMPANY;

  const [form, setForm] = useState(() => buildInitialForm(user));
  const [saving, setSaving] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  // Change Password State (`POST /api/v1/auth/change-password`)
  const [pwForm, setPwForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setForm(buildInitialForm(user));
    }
  }, [user]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setSuccessMsg("");
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleTrade = (tradeCode) => {
    setSuccessMsg("");
    setForm((prev) => {
      const exists = prev.trades.includes(tradeCode);
      return {
        ...prev,
        trades: exists
          ? prev.trades.filter((code) => code !== tradeCode)
          : [...prev.trades, tradeCode],
      };
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    setSuccessMsg("");

    if (isProvider && form.trades.length === 0) {
      setErrorAlert({
        title: lang === "ar" ? "بيانات ناقصة" : "Missing Trade",
        cause:
          lang === "ar"
            ? "يرجى اختيار تخصص واحد على الأقل."
            : "Select at least one trade specialization.",
      });
      return;
    }

    try {
      setSaving(true);

      // 1. Update base user profile (`PATCH /api/v1/users/me`)
      const userPayload = {
        fname: form.fname.trim(),
        lname: form.lname.trim(),
        email: form.email.trim(),
        phone_num: form.phone_num.trim(),
        city: form.city.trim(),
        ...(form.area.trim() ? { area: form.area.trim() } : {}),
        ...(form.street.trim() ? { street: form.street.trim() } : {}),
        ...(form.preferred_lang ? { preferred_lang: form.preferred_lang } : {}),
      };

      await apiRequest(API_CONFIG.endpoints.usersMe, {
        method: "PATCH",
        body: userPayload,
      });

      // 2. Update provider subtype fields if applicable (`PATCH /api/v1/providers/me`)
      if (isProvider) {
        const providerPayload = {
          description: form.description.trim(),
          trades: form.trades,
          ...(isWorker
            ? {
                hourly_rate: Number(form.hourly_rate),
                ...(form.availability.trim()
                  ? { availability: form.availability.trim() }
                  : {}),
                ...(String(form.experience).trim()
                  ? { experience: String(form.experience).trim() }
                  : {}),
              }
            : {}),
          ...(isCompany
            ? {
                name: form.name.trim(),
                ...(form.rep_title.trim() ? { rep_title: form.rep_title.trim() } : {}),
                ...(form.found_at ? { found_at: form.found_at } : {}),
              }
            : {}),
        };

        await providerService.updateMe(providerPayload);
      }

      if (typeof refreshMe === "function") {
        await refreshMe();
      }

      setSuccessMsg(
        lang === "ar" ? "تم حفظ تعديلات الحساب بنجاح." : "Account settings saved successfully."
      );
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess("");

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError({
        title: lang === "ar" ? "عدم تطابق كلمة المرور" : "Password Mismatch",
        cause:
          lang === "ar"
            ? "تأكيد كلمة المرور الجديدة غير مطابق."
            : "Confirmation password must match the new password.",
      });
      return;
    }

    try {
      setPwSaving(true);
      await authService.changePassword({
        oldPassword: pwForm.oldPassword,
        newPassword: pwForm.newPassword,
        confirmPassword: pwForm.confirmPassword,
      });
      setPwForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setPwSuccess(
        lang === "ar"
          ? "تم تغيير كلمة المرور بنجاح."
          : "Password changed successfully."
      );
    } catch (err) {
      setPwError(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setPwSaving(false);
    }
  };

  const accountStatus = user?.status || USER_STATUSES.ACTIVE;
  const docStatus = user?.provider?.doc_status || PROVIDER_DOC_STATUSES.PENDING;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D53]">
            {getRoleDisplayLabel(user, lang)}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {lang === "ar" ? "إعدادات الحساب والملف الشخصي" : "Account & Profile Settings"}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1 mb-0">
            {lang === "ar"
              ? "تحديث بيانات التواصل، الموقع الجغرافي، وتفاصيل التخصص المهني."
              : "Manage your personal details, location, professional profile, and security."}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge status={accountStatus} lang={lang} />
          {isProvider && <Badge status={docStatus} lang={lang} />}
        </div>
      </section>

      {/* Main Profile & Provider Settings Form */}
      <form onSubmit={handleProfileSubmit} className="space-y-6">
        <section className="sh-card space-y-4">
          <h2 className="text-base font-bold text-[#374151] m-0 pb-3 border-b border-[#E2E0DC]">
            {lang === "ar" ? "البيانات الأساسية والعنوان" : "Personal Details & Location"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "الاسم الأول" : "First Name"}
              </span>
              <input
                name="fname"
                required
                maxLength={50}
                className="sh-input"
                value={form.fname}
                onChange={handleFieldChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "اسم العائلة" : "Last Name"}
              </span>
              <input
                name="lname"
                required
                maxLength={50}
                className="sh-input"
                value={form.lname}
                onChange={handleFieldChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "البريد الإلكتروني" : "Email Address"}
              </span>
              <input
                type="email"
                name="email"
                required
                className="sh-input"
                value={form.email}
                onChange={handleFieldChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "رقم الهاتف" : "Phone Number"}
              </span>
              <input
                type="tel"
                name="phone_num"
                required
                className="sh-input tabular-nums"
                value={form.phone_num}
                onChange={handleFieldChange}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "المدينة" : "City"}
              </span>
              <input
                name="city"
                required
                maxLength={100}
                className="sh-input"
                value={form.city}
                onChange={handleFieldChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "المنطقة / الحي" : "Area / District"}
              </span>
              <input
                name="area"
                maxLength={100}
                className="sh-input"
                value={form.area}
                onChange={handleFieldChange}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "الشارع" : "Street"}
              </span>
              <input
                name="street"
                maxLength={200}
                className="sh-input"
                value={form.street}
                onChange={handleFieldChange}
              />
            </label>
          </div>
        </section>

        {/* Provider Specific Profile Section */}
        {isProvider && (
          <section className="sh-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E0DC]">
              <h2 className="text-base font-bold text-[#374151] m-0">
                {lang === "ar" ? "الملف المهني والتخصصات" : "Provider Profile & Trades"}
              </h2>
              <span className="sh-tag sh-tag--bronze">
                {isCompany
                  ? lang === "ar"
                    ? "شركة مقاولات"
                    : "Contracting Company"
                  : lang === "ar"
                  ? "فني / مقاول فردي"
                  : "Individual Worker"}
              </span>
            </div>

            {isCompany && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "اسم الشركة" : "Company Name"}
                  </span>
                  <input
                    name="name"
                    required
                    maxLength={150}
                    className="sh-input"
                    value={form.name}
                    onChange={handleFieldChange}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "صفة الممثل القانوني" : "Representative Title"}
                  </span>
                  <input
                    name="rep_title"
                    maxLength={100}
                    className="sh-input"
                    value={form.rep_title}
                    onChange={handleFieldChange}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "تاريخ التأسيس" : "Founded Date"}
                  </span>
                  <input
                    type="date"
                    name="found_at"
                    className="sh-input tabular-nums"
                    value={form.found_at}
                    onChange={handleFieldChange}
                  />
                </label>
              </div>
            )}

            {isWorker && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "سعر الساعة (ج.م)" : "Hourly Rate (EGP)"}
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    name="hourly_rate"
                    className="sh-input tabular-nums"
                    value={form.hourly_rate}
                    onChange={handleFieldChange}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "حالة التفرغ" : "Availability Status"}
                  </span>
                  <select
                    name="availability"
                    className="sh-select"
                    value={form.availability}
                    onChange={handleFieldChange}
                  >
                    <option value="AVAILABLE">
                      {lang === "ar" ? "متاح لاستقبال مشاريع" : "Available"}
                    </option>
                    <option value="BUSY">
                      {lang === "ar" ? "مشغول حالياً" : "Busy"}
                    </option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    {lang === "ar" ? "سنوات / تفاصيل الخبرة" : "Experience"}
                  </span>
                  <input
                    name="experience"
                    maxLength={2000}
                    className="sh-input"
                    placeholder={lang === "ar" ? "مثال: 7 سنوات في التشطيبات" : "e.g. 7 years"}
                    value={form.experience}
                    onChange={handleFieldChange}
                  />
                </label>
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "نبذة مهنية عن الأعمال والخدمات" : "Professional Bio"}
              </span>
              <textarea
                name="description"
                rows={3}
                required
                maxLength={2000}
                className="sh-textarea"
                value={form.description}
                onChange={handleFieldChange}
              />
            </label>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#4B5563]">
                {lang === "ar" ? "التخصصات المعتمدة" : "Trade Specializations"}
              </span>
              <div className="flex flex-wrap gap-2">
                {TRADES.map((trade) => {
                  const active = form.trades.includes(trade.code);
                  return (
                    <button
                      key={trade.code}
                      type="button"
                      onClick={() => handleToggleTrade(trade.code)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#374151] text-white border-[#374151]"
                          : "bg-[#F7F6F3] text-[#4B5563] border-[#E2E0DC] hover:border-[#8C6D53]"
                      }`}
                    >
                      {lang === "ar" ? trade.nameAr : trade.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

        {successMsg && (
          <div className="px-4 py-3 rounded-lg bg-[#EEF5F2] border border-[#2E6F5E]/30 text-[#2E6F5E] text-sm font-semibold">
            {successMsg}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            className="sh-btn"
            disabled={saving}
            onClick={() => user && setForm(buildInitialForm(user))}
          >
            {lang === "ar" ? "إلغاء التعديلات" : "Reset"}
          </button>
          <button type="submit" className="sh-btn sh-btn--bronze" disabled={saving}>
            {saving
              ? lang === "ar"
                ? "جاري الحفظ..."
                : "Saving..."
              : lang === "ar"
              ? "حفظ التغييرات"
              : "Save Changes"}
          </button>
        </div>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handlePasswordSubmit} className="sh-card space-y-4">
        <h2 className="text-base font-bold text-[#374151] m-0 pb-3 border-b border-[#E2E0DC]">
          {lang === "ar" ? "تغيير كلمة المرور" : "Change Password"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {lang === "ar" ? "كلمة المرور الحالية" : "Current Password"}
            </span>
            <input
              type="password"
              required
              className="sh-input"
              value={pwForm.oldPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, oldPassword: e.target.value }))}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {lang === "ar" ? "كلمة المرور الجديدة" : "New Password"}
            </span>
            <input
              type="password"
              required
              minLength={8}
              className="sh-input"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {lang === "ar" ? "تأكيد كلمة المرور" : "Confirm New Password"}
            </span>
            <input
              type="password"
              required
              minLength={8}
              className="sh-input"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            />
          </label>
        </div>

        <FriendlyAlert error={pwError} onDismiss={() => setPwError(null)} />

        {pwSuccess && (
          <div className="px-4 py-3 rounded-lg bg-[#EEF5F2] border border-[#2E6F5E]/30 text-[#2E6F5E] text-sm font-semibold">
            {pwSuccess}
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" className="sh-btn sh-btn--primary" disabled={pwSaving}>
            {pwSaving
              ? lang === "ar"
                ? "جاري التحديث..."
                : "Updating..."
              : lang === "ar"
              ? "تحديث كلمة المرور"
              : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}