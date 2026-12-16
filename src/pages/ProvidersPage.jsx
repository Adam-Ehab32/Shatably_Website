import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { providerService } from "../services/providerService.js";
import { jobService } from "../services/jobService.js";
import { invitationService } from "../services/invitationsService.js";
import { ROLES, PROVIDER_TYPES, normalizeRole } from "../constants/roles.js";
import { TRADES, getTradeLabel } from "../constants/trades.js";
import { JOB_POST_STATUSES } from "../constants/statuses.js";
import { formatCurrency } from "../utils/formatters.js";
import { buildFriendlyError } from "../utils/friendlyError.js";
import Badge from "../components/ui/Badge.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function ProvidersPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isClient = normalizeRole(user) === ROLES.CLIENT;

  const [filters, setFilters] = useState({
    q: searchParams.get("q") || "",
    trade: searchParams.get("trade") || "",
    city: searchParams.get("city") || "",
    type: searchParams.get("type") || "",
    minRating: searchParams.get("minRating") || "",
    maxHourlyRate: searchParams.get("maxHourlyRate") || "",
    sort: searchParams.get("sort") || "rating",
    forPost: searchParams.get("forPost") || "",
  });

  const [providers, setProviders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  // Client's open posts (for Direct Invite flow)
  const [myOpenPosts, setMyOpenPosts] = useState([]);

  // Provider Profile & Portfolio Drawer Modal
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Direct Invite Modal
  const [inviteTarget, setInviteTarget] = useState(null);
  const [invitePostId, setInvitePostId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState("");

  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await providerService.list({
        ...filters,
        limit: 24,
      });
      const items = res?.data?.items || res?.items || [];
      setProviders(items);
      setMeta(res?.data?.meta || res?.meta || null);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [filters, lang]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  useEffect(() => {
    if (!isClient) return;
    jobService
      .list({ limit: 50 })
      .then((res) => {
        const posts = res?.data?.items || res?.items || [];
        const open = posts.filter((p) => p.status === JOB_POST_STATUSES.OPEN);
        setMyOpenPosts(open);
        if (open.length > 0 && !invitePostId) {
          setInvitePostId(filters.forPost || open[0].post_id);
        }
      })
      .catch(() => {});
  }, [isClient, filters.forPost, invitePostId]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      const params = new URLSearchParams();
      Object.entries(next).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      setSearchParams(params, { replace: true });
      return next;
    });
  };

  const handleInspectProvider = async (providerId) => {
    try {
      setLoadingProfile(true);
      setSelectedProfile({ provider: null, portfolio: [] });
      const res = await providerService.getById(providerId);
      setSelectedProfile(res?.data || res);
    } catch (err) {
      setSelectedProfile(null);
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoadingProfile(false);
    }
  };

  const openInviteModal = (provider) => {
    setInviteFeedback("");
    setInviteMessage("");
    setInviteTarget(provider);
    if (!invitePostId && myOpenPosts.length > 0) {
      setInvitePostId(myOpenPosts[0].post_id);
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteTarget || !invitePostId) return;
    try {
      setInviting(true);
      await invitationService.create(invitePostId, {
        provider_id: inviteTarget.u_id,
        ...(inviteMessage.trim() ? { message: inviteMessage.trim() } : {}),
      });
      setInviteFeedback(
        isAr
          ? "تم إرسال الدعوة بنجاح إلى مقدم الخدمة."
          : "Direct invitation sent successfully."
      );
      setTimeout(() => {
        setInviteTarget(null);
        setInviteFeedback("");
        fetchProviders();
      }, 1100);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "دليل مقدمي الخدمات المعتمدين" : "VERIFIED DIRECTORY"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "الفنيون وشركات المقاولات" : "Craftsmen & Contracting Companies"}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1 mb-0">
            {isAr
              ? "استعرض التخصصات، التقييمات، وسابقة الأعمال الموثقة قبل إرسال دعوة مباشرة لمشروعك."
              : "Compare verified trades, ratings, and completed portfolios before sending a direct project invitation."}
          </p>
        </div>

        {meta?.total !== undefined && (
          <div className="px-3.5 py-2 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] text-xs font-bold text-[#374151] tabular-nums">
            {isAr ? `النتائج: ${meta.total}` : `${meta.total} Verified Providers`}
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <section className="sh-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          type="search"
          className="sh-input lg:col-span-2"
          placeholder={isAr ? "ابحث بالاسم أو الشركة أو الوصف..." : "Search name, company, or bio..."}
          value={filters.q}
          onChange={(e) => handleFilterChange("q", e.target.value)}
        />

        <select
          className="sh-select"
          value={filters.trade}
          onChange={(e) => handleFilterChange("trade", e.target.value)}
        >
          <option value="">{isAr ? "جميع التخصصات" : "All Trades"}</option>
          {TRADES.map((t) => (
            <option key={t.code} value={t.code}>
              {isAr ? t.nameAr : t.nameEn}
            </option>
          ))}
        </select>

        <select
          className="sh-select"
          value={filters.type}
          onChange={(e) => handleFilterChange("type", e.target.value)}
        >
          <option value="">{isAr ? "كل الفئات" : "All Types"}</option>
          <option value={PROVIDER_TYPES.WORKER}>
            {isAr ? "فني / مقاول مستقل" : "Individual Worker"}
          </option>
          <option value={PROVIDER_TYPES.CONTRACTING_COMPANY}>
            {isAr ? "شركة مقاولات" : "Contracting Company"}
          </option>
        </select>

        <input
          type="text"
          className="sh-input"
          placeholder={isAr ? "المدينة (مثل: Cairo)" : "City (e.g. Cairo)"}
          value={filters.city}
          onChange={(e) => handleFilterChange("city", e.target.value)}
        />

        <select
          className="sh-select"
          value={filters.sort}
          onChange={(e) => handleFilterChange("sort", e.target.value)}
        >
          <option value="rating">{isAr ? "الأعلى تقييماً" : "Highest Rating"}</option>
          <option value="hourly_rate">{isAr ? "الأقل سعراً للساعة" : "Lowest Hourly Rate"}</option>
          <option value="newest">{isAr ? "الأحدث انضماماً" : "Newest"}</option>
        </select>

        {isClient && myOpenPosts.length > 0 && (
          <div className="sm:col-span-2 lg:col-span-6 pt-2 border-t border-[#E2E0DC] flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[#4B5563]">
              {isAr
                ? "فحص حالة الدعوة لمشروع محدد:"
                : "Check invite eligibility for project:"}
            </span>
            <select
              className="sh-select max-w-sm !min-h-9 !text-xs"
              value={filters.forPost}
              onChange={(e) => handleFilterChange("forPost", e.target.value)}
            >
              <option value="">{isAr ? "اختر مشروعاً مفتوحاً..." : "Select an open post..."}</option>
              {myOpenPosts.map((post) => (
                <option key={post.post_id} value={post.post_id}>
                  {post.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {/* Providers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="sh-card space-y-3">
              <div className="sh-skeleton h-5 w-2/3" />
              <div className="sh-skeleton h-4 w-1/3" />
              <div className="sh-skeleton h-14 w-full" />
              <div className="sh-skeleton h-9 w-full" />
            </div>
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div className="sh-card text-center py-12 space-y-2">
          <p className="text-base font-bold text-[#374151] m-0">
            {isAr ? "لا يوجد مقدمو خدمات مطابقون لبحثك" : "No providers match your filters"}
          </p>
          <p className="text-xs text-[#6B7280] m-0">
            {isAr
              ? "جرّب إزالة بعض الفلاتر أو البحث في مدينة أخرى."
              : "Try clearing one or more filters to broaden your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {providers.map((provider) => {
            const isComp =
              provider.provider_type === PROVIDER_TYPES.CONTRACTING_COMPANY;
            const displayTitle = isComp
              ? provider.name || `${provider.fname} ${provider.lname}`
              : `${provider.fname} ${provider.lname}`;
            const ratingVal = Number(provider.avg_rating || 0).toFixed(1);

            return (
              <article
                key={provider.u_id}
                className="sh-card flex flex-col justify-between gap-4 hover:border-[#8C6D53] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#8C6D53]">
                        {isComp
                          ? isAr
                            ? "شركة مقاولات"
                            : "Contracting Company"
                          : isAr
                          ? "فني مستقل"
                          : "Independent Worker"}
                      </span>
                      <h2 className="text-base font-bold text-[#374151] truncate mt-0.5 mb-0">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-[#6B7280] m-0">
                        {provider.city}
                        {provider.area ? ` · ${provider.area}` : ""}
                      </p>
                    </div>

                    <div className="px-2.5 py-1 rounded-lg bg-[#F5F1ED] border border-[#8C6D53]/25 text-xs font-bold text-[#374151] tabular-nums shrink-0">
                      ★ {ratingVal}
                    </div>
                  </div>

                  <p className="text-xs text-[#4B5563] line-clamp-3 m-0 leading-relaxed">
                    {provider.description}
                  </p>

                  {/* Trades Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {(provider.trades || []).slice(0, 4).map((code) => (
                      <span key={code} className="sh-tag !text-[11px]">
                        {getTradeLabel(code, lang)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E0DC] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    {!isComp && provider.hourly_rate ? (
                      <span className="font-bold text-[#374151] tabular-nums">
                        {formatCurrency(provider.hourly_rate, "EGP")}{" "}
                        <span className="font-normal text-[#6B7280]">
                          / {isAr ? "ساعة" : "hr"}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[#6B7280]">
                        {provider.rep_title || (isAr ? "حساب شركة موثق" : "Verified Firm")}
                      </span>
                    )}

                    {provider.alreadyInvited ? (
                      <Badge
                        status="PENDING"
                        label={isAr ? "تمت دعوته" : "Invited"}
                        lang={lang}
                      />
                    ) : provider.alreadyApplied ? (
                      <Badge
                        status="ACCEPTED"
                        label={isAr ? "قدّم عرضاً" : "Applied"}
                        lang={lang}
                      />
                    ) : (
                      <Badge status="APPROVED" lang={lang} />
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleInspectProvider(provider.u_id)}
                      className="sh-btn flex-1 !min-h-9 !text-xs"
                    >
                      {isAr ? "الملف وسابقة الأعمال" : "Profile & Portfolio"}
                    </button>

                    {isClient && (
                      <button
                        type="button"
                        disabled={
                          myOpenPosts.length === 0 ||
                          provider.alreadyInvited ||
                          provider.alreadyApplied
                        }
                        onClick={() => openInviteModal(provider)}
                        className="sh-btn sh-btn--bronze !min-h-9 !px-3 !text-xs"
                      >
                        {isAr ? "دعوة لمشروع" : "Invite"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Provider Profile & Portfolio Preview Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 bg-[#374151]/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E0DC] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
              <h3 className="text-base font-bold text-[#374151] m-0">
                {isAr ? "ملف مقدم الخدمة وسابقة الأعمال" : "Provider Profile & Portfolio"}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="sh-btn !min-h-8 !px-2.5 !text-xs"
              >
                ✕
              </button>
            </div>

            {loadingProfile || !selectedProfile.provider ? (
              <div className="space-y-3 py-6">
                <div className="sh-skeleton h-6 w-1/2" />
                <div className="sh-skeleton h-20 w-full" />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-bold text-[#374151] m-0">
                      {selectedProfile.provider.name ||
                        `${selectedProfile.provider.fname} ${selectedProfile.provider.lname}`}
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-1 mb-0">
                      {selectedProfile.provider.city}
                      {selectedProfile.provider.area
                        ? ` · ${selectedProfile.provider.area}`
                        : ""}{" "}
                      · ★ {Number(selectedProfile.provider.avg_rating || 0).toFixed(1)}
                    </p>
                  </div>
                  <Badge status="APPROVED" lang={lang} />
                </div>

                <p className="text-sm text-[#4B5563] m-0 leading-relaxed">
                  {selectedProfile.provider.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(selectedProfile.provider.trades || []).map((code) => (
                    <span key={code} className="sh-tag sh-tag--bronze">
                      {getTradeLabel(code, lang)}
                    </span>
                  ))}
                </div>

                <div className="space-y-3 pt-2 border-t border-[#E2E0DC]">
                  <h5 className="text-sm font-bold text-[#374151] m-0">
                    {isAr
                      ? `معرض الأعمال المنجزة (${selectedProfile.portfolioCount || 0})`
                      : `Completed Portfolio (${selectedProfile.portfolioCount || 0})`}
                  </h5>

                  {Array.isArray(selectedProfile.portfolio) &&
                  selectedProfile.portfolio.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedProfile.portfolio.map((item) => (
                        <div
                          key={item.p_id || item.id}
                          className="p-3.5 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] space-y-1.5"
                        >
                          <p className="text-sm font-bold text-[#374151] m-0">
                            {item.title}
                          </p>
                          {item.description && (
                            <p className="text-xs text-[#4B5563] m-0 line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B7280] m-0">
                      {isAr
                        ? "لا توجد أعمال مضافة في المعرض حتى الآن."
                        : "No portfolio items published yet."}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct Invite Modal */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 bg-[#374151]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSendInvite}
            className="bg-white border border-[#E2E0DC] rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
              <h3 className="text-base font-bold text-[#374151] m-0">
                {isAr ? "إرسال دعوة مباشرة لمشروع" : "Send Direct Project Invitation"}
              </h3>
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="sh-btn !min-h-8 !px-2.5 !text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#4B5563] m-0">
              {isAr ? "مقدم الخدمة: " : "Inviting: "}
              <strong className="text-[#374151]">
                {inviteTarget.name || `${inviteTarget.fname} ${inviteTarget.lname}`}
              </strong>
            </p>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "اختر المشروع المفتوح" : "Select Open Job Post"}
              </span>
              <select
                required
                className="sh-select"
                value={invitePostId}
                onChange={(e) => setInvitePostId(e.target.value)}
              >
                {myOpenPosts.map((post) => (
                  <option key={post.post_id} value={post.post_id}>
                    {post.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "رسالة الدعوة (اختياري)" : "Invitation Note (optional)"}
              </span>
              <textarea
                rows={3}
                maxLength={1000}
                className="sh-textarea"
                placeholder={
                  isAr
                    ? "اكتب تفاصيل مختصرة حول سبب اختيارك لمقدم الخدمة..."
                    : "Share a brief note about your project scope..."
                }
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
              />
            </label>

            {inviteFeedback && (
              <div className="px-3 py-2 rounded-lg bg-[#EEF5F2] text-[#2E6F5E] text-xs font-semibold">
                {inviteFeedback}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="sh-btn !min-h-9 !text-xs"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={inviting || !invitePostId}
                className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
              >
                {inviting
                  ? isAr
                    ? "جاري الإرسال..."
                    : "Sending..."
                  : isAr
                  ? "تأكيد وإرسال الدعوة"
                  : "Send Invitation"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}