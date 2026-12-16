import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { jobService } from "../services/jobService.js";
import { ROLES, normalizeRole } from "../constants/roles.js";
import { TRADES, getTradeLabel } from "../constants/trades.js";
import { JOB_POST_STATUSES } from "../constants/statuses.js";
import { formatCurrency, formatDate } from "../utils/formatters.js";
import { buildFriendlyError } from "../utils/friendlyError.js";
import Badge from "../components/ui/Badge.jsx";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function JobsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const role = normalizeRole(user);
  const isClient = role === ROLES.CLIENT;
  const isProvider = role === ROLES.PROVIDER;

  const [feedMode, setFeedMode] = useState("all"); // "all" | "recommended"
  const [filters, setFilters] = useState({
    q: searchParams.get("q") || "",
    trade: searchParams.get("trade") || "",
    city: searchParams.get("city") || "",
    property_type: searchParams.get("property_type") || "",
    sort: searchParams.get("sort") || "newest",
  });

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  // Create Job Post Modal (Client only)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [newPost, setNewPost] = useState({
    title: "",
    description: "",
    property_type: "Apartment",
    property_space: "",
    location: user?.city || "Cairo",
    budget: "",
    trades: [{ type: "PAINTING", count: 1 }],
  });

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      if (isProvider && feedMode === "recommended") {
        const res = await jobService.recommended();
        setPosts(res?.data?.items || res?.items || res?.data || []);
      } else {
        const res = await jobService.list({
          ...filters,
          limit: 24,
        });
        setPosts(res?.data?.items || res?.items || []);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [filters, feedMode, isProvider, lang]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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

  const addTradeRow = () => {
    const used = new Set(newPost.trades.map((t) => t.type));
    const available = TRADES.find((t) => !used.has(t.code));
    if (!available) return;
    setNewPost((prev) => ({
      ...prev,
      trades: [...prev.trades, { type: available.code, count: 1 }],
    }));
  };

  const updateTradeRow = (index, field, value) => {
    setNewPost((prev) => ({
      ...prev,
      trades: prev.trades.map((row, idx) =>
        idx === index
          ? { ...row, [field]: field === "count" ? Number(value) || 1 : value }
          : row
      ),
    }));
  };

  const removeTradeRow = (index) => {
    if (newPost.trades.length <= 1) return;
    setNewPost((prev) => ({
      ...prev,
      trades: prev.trades.filter((_, idx) => idx !== index),
    }));
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    try {
      setCreating(true);
      await jobService.create(
        {
          title: newPost.title.trim(),
          ...(newPost.description.trim()
            ? { description: newPost.description.trim() }
            : {}),
          property_type: newPost.property_type.trim(),
          ...(newPost.property_space.trim()
            ? { property_space: newPost.property_space.trim() }
            : {}),
          location: newPost.location.trim(),
          ...(newPost.budget !== "" ? { budget: Number(newPost.budget) } : {}),
          trades: newPost.trades,
        },
        photos
      );
      setShowCreateModal(false);
      setPhotos([]);
      setNewPost({
        title: "",
        description: "",
        property_type: "Apartment",
        property_space: "",
        location: user?.city || "Cairo",
        budget: "",
        trades: [{ type: "PAINTING", count: 1 }],
      });
      fetchPosts();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setCreating(false);
    }
  };

  const handleCancelPost = async (postId) => {
    try {
      await jobService.updateStatus(postId, {
        status: JOB_POST_STATUSES.CANCELLED,
      });
      fetchPosts();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isClient
              ? isAr
                ? "إدارة مشاريعي"
                : "CLIENT PROJECT BOARD"
              : isAr
              ? "المشاريع المتاحة للتنفيذ"
              : "ARCHITECTURAL JOB FEED"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isClient
              ? isAr
                ? "مشاريع التشطيب الخاصة بك"
                : "My Finishing Projects"
              : isAr
              ? "استكشف المشاريع وقدّم عرضك"
              : "Browse Finishing & Renovation Jobs"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isProvider && (
            <div className="inline-flex rounded-lg border border-[#E2E0DC] p-0.5 bg-[#F7F6F3]">
              <button
                type="button"
                onClick={() => setFeedMode("all")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  feedMode === "all"
                    ? "bg-white text-[#374151] shadow-xs"
                    : "text-[#6B7280]"
                }`}
              >
                {isAr ? "جميع المشاريع" : "All Open Jobs"}
              </button>
              <button
                type="button"
                onClick={() => setFeedMode("recommended")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  feedMode === "recommended"
                    ? "bg-white text-[#8C6D53] shadow-xs"
                    : "text-[#6B7280]"
                }`}
              >
                {isAr ? "مقترحة لتخصصي" : "Recommended for Me"}
              </button>
            </div>
          )}

          {isClient && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="sh-btn sh-btn--bronze"
            >
              {isAr ? "+ نشر مشروع تشطيب جديد" : "+ Post New Job"}
            </button>
          )}
        </div>
      </section>

      {/* Filter Bar */}
      {feedMode === "all" && (
        <section className="sh-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="search"
            className="sh-input lg:col-span-2"
            placeholder={isAr ? "ابحث بالعنوان أو الوصف..." : "Search job title or details..."}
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

          <input
            type="text"
            className="sh-input"
            placeholder={isAr ? "المدينة / الموقع" : "City / Location"}
            value={filters.city}
            onChange={(e) => handleFilterChange("city", e.target.value)}
          />

          <select
            className="sh-select"
            value={filters.sort}
            onChange={(e) => handleFilterChange("sort", e.target.value)}
          >
            <option value="newest">{isAr ? "الأحدث نشراً" : "Newest First"}</option>
            <option value="budget_high">{isAr ? "الأعلى ميزانية" : "Highest Budget"}</option>
            <option value="budget_low">{isAr ? "الأقل ميزانية" : "Lowest Budget"}</option>
          </select>
        </section>
      )}

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {/* Jobs List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="sh-card space-y-3">
              <div className="sh-skeleton h-5 w-3/4" />
              <div className="sh-skeleton h-16 w-full" />
              <div className="sh-skeleton h-9 w-1/2" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="sh-card text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#374151] m-0">
            {isClient
              ? isAr
                ? "لم تقم بنشر أي مشاريع بعد"
                : "You haven't posted any jobs yet"
              : isAr
              ? "لا توجد مشاريع مطابقة حالياً"
              : "No matching open jobs found"}
          </p>
          {isClient && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="sh-btn sh-btn--bronze"
            >
              {isAr ? "أنشئ مشروعك الأول الآن" : "Create Your First Job"}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map((post) => {
            const postId = post.post_id || post.id;
            const tradesList = Array.isArray(post.trades) ? post.trades : [];

            return (
              <article
                key={postId}
                className="sh-card flex flex-col justify-between gap-4 hover:border-[#8C6D53] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                        <span className="font-semibold text-[#8C6D53]">
                          {post.property_type}
                        </span>
                        {post.property_space && <span>· {post.property_space}</span>}
                        <span>· {post.location}</span>
                      </div>
                      <h2 className="text-base font-bold text-[#374151] mt-1 mb-0">
                        {post.title}
                      </h2>
                    </div>
                    <Badge status={post.status} lang={lang} />
                  </div>

                  {post.description && (
                    <p className="text-xs text-[#4B5563] line-clamp-3 m-0 leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  {/* Required Trades */}
                  <div className="flex flex-wrap gap-1.5">
                    {tradesList.map((item, idx) => {
                      const code = typeof item === "string" ? item : item.type;
                      const count = typeof item === "object" ? item.count : null;
                      return (
                        <span key={`${code}-${idx}`} className="sh-tag">
                          {getTradeLabel(code, lang)}
                          {count ? ` ×${count}` : ""}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E0DC] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-[#6B7280] block">
                      {isAr ? "الميزانية التقديرية" : "Estimated Budget"}
                    </span>
                    <strong className="text-sm font-bold text-[#374151] tabular-nums">
                      {post.budget
                        ? formatCurrency(post.budget, "EGP")
                        : isAr
                        ? "حسب العرض"
                        : "Open to Bids"}
                    </strong>
                    {post.created_at && (
                      <span className="text-[#6B7280] ms-2 tabular-nums">
                        · {formatDate(post.created_at, isAr ? "ar-EG" : "en-US")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isProvider && post.status === JOB_POST_STATUSES.OPEN && (
                      <Link
                        to={`/provider/jobs/${postId}/apply`}
                        className="sh-btn sh-btn--bronze !min-h-9 !px-3.5 !text-xs"
                      >
                        {isAr ? "تقديم عرض" : "Submit Proposal"}
                      </Link>
                    )}

                    {isClient && post.status === JOB_POST_STATUSES.OPEN && (
                      <>
                        <Link
                          to={`/providers?forPost=${postId}`}
                          className="sh-btn !min-h-9 !px-3 !text-xs"
                        >
                          {isAr ? "دعوة فنيين" : "Invite Pros"}
                        </Link>
                        <Link
                          to={`/proposals?postId=${postId}`}
                          className="sh-btn sh-btn--primary !min-h-9 !px-3 !text-xs"
                        >
                          {isAr ? "العروض" : "Proposals"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCancelPost(postId)}
                          className="sh-btn !min-h-9 !px-2.5 !text-xs !text-[#9E4747]"
                        >
                          {isAr ? "إلغاء" : "Cancel"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Client Create Job Post Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#374151]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="bg-white border border-[#E2E0DC] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
              <h3 className="text-base font-bold text-[#374151] m-0">
                {isAr ? "نشر مشروع تشطيب جديد" : "Create New Finishing Job Post"}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="sh-btn !min-h-8 !px-2.5 !text-xs"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "عنوان المشروع" : "Project Title"}
                </span>
                <input
                  required
                  maxLength={150}
                  className="sh-input"
                  placeholder={
                    isAr
                      ? "مثال: تشطيب شقة 180 متر بالتجمع الخامس"
                      : "e.g. 180m² Apartment Full Finishing in New Cairo"
                  }
                  value={newPost.title}
                  onChange={(e) => setNewPost((p) => ({ ...p, title: e.target.value }))}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "نوع الوحدة / العقار" : "Property Type"}
                </span>
                <select
                  required
                  className="sh-select"
                  value={newPost.property_type}
                  onChange={(e) =>
                    setNewPost((p) => ({ ...p, property_type: e.target.value }))
                  }
                >
                  <option value="Apartment">{isAr ? "شقة سكنية" : "Apartment"}</option>
                  <option value="Villa">{isAr ? "فيلا / دوبلكس" : "Villa / Duplex"}</option>
                  <option value="Office">{isAr ? "مكتب إداري" : "Office"}</option>
                  <option value="Commercial">{isAr ? "محل تجاري / عيادة" : "Commercial"}</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "المساحة التقريبية (اختياري)" : "Property Space (optional)"}
                </span>
                <input
                  maxLength={50}
                  className="sh-input"
                  placeholder={isAr ? "مثال: 180 متر مربع" : "e.g. 180 sqm"}
                  value={newPost.property_space}
                  onChange={(e) =>
                    setNewPost((p) => ({ ...p, property_space: e.target.value }))
                  }
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "الموقع / المدينة" : "Location"}
                </span>
                <input
                  required
                  maxLength={200}
                  className="sh-input"
                  value={newPost.location}
                  onChange={(e) => setNewPost((p) => ({ ...p, location: e.target.value }))}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "الميزانية التقديرية (ج.م - اختياري)" : "Estimated Budget (EGP)"}
                </span>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="sh-input tabular-nums"
                  value={newPost.budget}
                  onChange={(e) => setNewPost((p) => ({ ...p, budget: e.target.value }))}
                />
              </label>
            </div>

            {/* Required Trades Builder */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "التخصصات المطلوبة والعدد" : "Required Trades & Headcount"}
                </span>
                <button
                  type="button"
                  onClick={addTradeRow}
                  className="text-xs font-bold text-[#8C6D53] hover:underline cursor-pointer"
                >
                  {isAr ? "+ إضافة تخصص آخر" : "+ Add Trade"}
                </button>
              </div>

              <div className="space-y-2">
                {newPost.trades.map((row, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <select
                      className="sh-select flex-1"
                      value={row.type}
                      onChange={(e) => updateTradeRow(index, "type", e.target.value)}
                    >
                      {TRADES.map((t) => (
                        <option key={t.code} value={t.code}>
                          {isAr ? t.nameAr : t.nameEn}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      className="sh-input w-24 tabular-nums"
                      value={row.count}
                      onChange={(e) => updateTradeRow(index, "count", e.target.value)}
                    />
                    {newPost.trades.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTradeRow(index)}
                        className="sh-btn !min-h-10 !px-3 !text-[#9E4747]"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "وصف تفصيلي للأعمال المطلوبة" : "Project Description"}
              </span>
              <textarea
                rows={3}
                maxLength={5000}
                className="sh-textarea"
                value={newPost.description}
                onChange={(e) =>
                  setNewPost((p) => ({ ...p, description: e.target.value }))
                }
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "صور الموقع أو المخططات (حتى 10 صور)" : "Site Photos (up to 10)"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sh-input !py-1.5 text-xs"
                onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 10))}
              />
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E0DC]">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="sh-btn"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={creating}
                className="sh-btn sh-btn--bronze"
              >
                {creating
                  ? isAr
                    ? "جاري النشر..."
                    : "Publishing..."
                  : isAr
                  ? "نشر المشروع"
                  : "Publish Job"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}