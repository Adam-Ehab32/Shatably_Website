import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { applicationService } from "../../services/applicationService.js";
import { ROLES, normalizeRole } from "../../constants/roles.js";
import { APPLICATION_STATUSES } from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ProposalsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const role = normalizeRole(user);
  const isClient = role === ROLES.CLIENT;
  const isProvider = role === ROLES.PROVIDER;

  const postIdFilter = searchParams.get("postId") || "";
  const [statusFilter, setStatusFilter] = useState("");
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [actingId, setActingId] = useState(null);

  const loadProposals = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await applicationService.list({
        ...(postIdFilter ? { postId: postIdFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        limit: 30,
      });
      setProposals(res?.data?.items || res?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [postIdFilter, statusFilter, lang]);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  const handleStatusChange = async (appId, nextStatus) => {
    try {
      setActingId(appId);
      setErrorAlert(null);
      await applicationService.updateStatus(appId, { status: nextStatus });
      loadProposals();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isClient
              ? isAr
                ? "العروض المستلمة على مشاريعك"
                : "INCOMING CLIENT PROPOSALS"
              : isAr
              ? "عروض الأسعار المقدمة منك"
              : "SUBMITTED PROVIDER BIDS"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isClient
              ? isAr
                ? "مراجعة وقبول عروض التنفيذ"
                : "Review & Accept Proposals"
              : isAr
              ? "سجل عروضي الفنية والمالية"
              : "My Proposals & Bids"}
          </h1>
        </div>

        <select
          className="sh-select max-w-xs"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">{isAr ? "جميع الحالات" : "All Statuses"}</option>
          <option value={APPLICATION_STATUSES.PENDING}>
            {isAr ? "قيد المراجعة" : "Pending"}
          </option>
          <option value={APPLICATION_STATUSES.ACCEPTED}>
            {isAr ? "مقبول (تم التعاقد)" : "Accepted"}
          </option>
          <option value={APPLICATION_STATUSES.REJECTED}>
            {isAr ? "مرفوض" : "Rejected"}
          </option>
          <option value={APPLICATION_STATUSES.WITHDRAWN}>
            {isAr ? "مسحوب" : "Withdrawn"}
          </option>
        </select>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="sh-card space-y-2">
              <div className="sh-skeleton h-5 w-1/2" />
              <div className="sh-skeleton h-14 w-full" />
            </div>
          ))}
        </div>
      ) : proposals.length === 0 ? (
        <div className="sh-card text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#374151] m-0">
            {isAr ? "لا توجد عروض مطابقة حالياً" : "No proposals found"}
          </p>
          <Link to="/jobs" className="sh-btn sh-btn--bronze">
            {isClient
              ? isAr
                ? "العودة إلى مشاريعي"
                : "Back to My Jobs"
              : isAr
              ? "تصفح المشاريع المفتوحة"
              : "Browse Open Jobs"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((app) => {
            const appId = app.app_id || app.id;
            const post = app.jobPost || {};
            const provider = app.provider || {};
            const providerName =
              provider.company_name ||
              [provider.fname, provider.lname].filter(Boolean).join(" ") ||
              (isAr ? "مقدم خدمة" : "Provider");

            return (
              <article key={appId} className="sh-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-[#374151] m-0">
                        {post.title || (isAr ? "مشروع تشطيب" : "Finishing Project")}
                      </h2>
                      <Badge status={app.status} lang={lang} />
                    </div>
                    <p className="text-xs text-[#6B7280] m-0 tabular-nums">
                      {isClient && (
                        <>
                          {isAr ? "مقدم العرض: " : "Applicant: "}
                          <strong className="text-[#374151]">{providerName}</strong>
                          {provider.avg_rating !== undefined &&
                            ` (★ ${Number(provider.avg_rating || 0).toFixed(1)})`}{" "}
                          ·{" "}
                        </>
                      )}
                      {isAr ? "المدة: " : "Duration: "}
                      <strong className="text-[#374151]">{app.duration}</strong> ·{" "}
                      {isAr ? "البدء المقترح: " : "Start: "}
                      {formatDate(app.start_date, isAr ? "ar-EG" : "en-US")}
                    </p>
                  </div>

                  <div className="text-end">
                    <span className="text-[11px] text-[#6B7280] block">
                      {isAr ? "إجمالي قيمة العرض" : "Total Bid Amount"}
                    </span>
                    <strong className="text-lg font-bold text-[#8C6D53] tabular-nums">
                      {formatCurrency(app.bid, "EGP")}
                    </strong>
                  </div>
                </div>

                {app.message && (
                  <p className="text-xs text-[#4B5563] bg-[#F7F6F3] border border-[#E2E0DC] rounded-lg p-3 m-0">
                    {app.message}
                  </p>
                )}

                {/* Proposed Milestones Preview */}
                {Array.isArray(app.milestones) && app.milestones.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-[#374151]">
                      {isAr
                        ? `جدول المراحل المقترحة (${app.milestones.length})`
                        : `Proposed Milestones (${app.milestones.length})`}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {app.milestones.map((m, idx) => (
                        <div
                          key={m.milestone_id || idx}
                          className="p-2.5 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] text-xs flex items-center justify-between gap-2"
                        >
                          <span className="truncate font-semibold text-[#374151]">
                            {idx + 1}. {m.title}
                          </span>
                          <span className="font-bold text-[#8C6D53] tabular-nums shrink-0">
                            {formatCurrency(m.amount, "EGP")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Role-based Actions */}
                <div className="pt-3 border-t border-[#E2E0DC] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {app.status === APPLICATION_STATUSES.ACCEPTED && (
                      <>
                        <Link
                          to="/contracts"
                          className="sh-btn sh-btn--primary !min-h-9 !text-xs"
                        >
                          {isAr ? "فتح العقد والمراحل" : "Open Contract"}
                        </Link>
                        <Link
                          to="/messages"
                          className="sh-btn !min-h-9 !text-xs"
                        >
                          {isAr ? "فتح المحادثة" : "Open Chat"}
                        </Link>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isClient && app.status === APPLICATION_STATUSES.PENDING && (
                      <>
                        <button
                          type="button"
                          disabled={actingId === appId}
                          onClick={() =>
                            handleStatusChange(appId, APPLICATION_STATUSES.ACCEPTED)
                          }
                          className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                        >
                          {actingId === appId
                            ? isAr
                              ? "جاري التعاقد..."
                              : "Accepting..."
                            : isAr
                            ? "قبول العرض وإنشاء عقد"
                            : "Accept & Create Contract"}
                        </button>
                        <button
                          type="button"
                          disabled={actingId === appId}
                          onClick={() =>
                            handleStatusChange(appId, APPLICATION_STATUSES.REJECTED)
                          }
                          className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                        >
                          {isAr ? "رفض العرض" : "Reject"}
                        </button>
                      </>
                    )}

                    {isProvider && app.status === APPLICATION_STATUSES.PENDING && (
                      <button
                        type="button"
                        disabled={actingId === appId}
                        onClick={() =>
                          handleStatusChange(appId, APPLICATION_STATUSES.WITHDRAWN)
                        }
                        className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                      >
                        {isAr ? "سحب العرض" : "Withdraw Bid"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}