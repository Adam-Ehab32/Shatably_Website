import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { providerService } from "../../services/providerService.js";
import { jobService } from "../../services/jobService.js";
import { invitationService } from "../../services/invitationsService.js";
import { contractService } from "../../services/contractService.js";
import { paymentService } from "../../services/paymentService.js";
import { PROVIDER_TYPES } from "../../constants/roles.js";
import {
  CONTRACT_STATUSES,
  INVITATION_STATUSES,
  PAYMENT_STATUSES,
  PROVIDER_DOC_STATUSES,
} from "../../constants/statuses.js";
import { getTradeLabel } from "../../constants/trades.js";
import { formatCurrency } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";


export default function ProviderDashboard() {
  const { user, refreshMe } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const provider = user?.provider || {};
  const isWorker = provider.provider_type === PROVIDER_TYPES.WORKER;
  const [availability, setAvailability] = useState(provider.availability || "AVAILABLE");
  const [updatingAvail, setUpdatingAvail] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    if (provider.availability) {
      setAvailability(provider.availability);
    }
  }, [provider.availability]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorAlert(null);

    Promise.all([
      jobService.recommended().catch(() => ({ data: { items: [] } })),
      invitationService.list({ limit: 10 }),
      contractService.list({ limit: 20 }),
      paymentService.list({ limit: 20 }),
    ])
      .then(([recRes, invRes, conRes, payRes]) => {
        if (!active) return;
        setRecommendedJobs(recRes?.data?.items || recRes?.items || recRes?.data || []);
        setInvitations(invRes?.data?.items || invRes?.items || []);
        setContracts(conRes?.data?.items || conRes?.items || []);
        setPayments(payRes?.data?.items || payRes?.items || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lang]);

  const handleToggleAvailability = async (nextStatus) => {
    if (!isWorker || updatingAvail) return;
    try {
      setUpdatingAvail(true);
      setAvailability(nextStatus);
      await providerService.updateMe({ availability: nextStatus });
      if (typeof refreshMe === "function") {
        await refreshMe();
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setUpdatingAvail(false);
    }
  };

  const docStatus = provider.doc_status || PROVIDER_DOC_STATUSES.PENDING;
  const activeContractsCount = contracts.filter(
    (c) => c.status === CONTRACT_STATUSES.ACTIVE
  ).length;
  const completedContractsCount = contracts.filter(
    (c) => c.status === CONTRACT_STATUSES.COMPLETED
  ).length;
  const pendingInvitesCount = invitations.filter(
    (i) => i.status === INVITATION_STATUSES.PENDING
  ).length;

  const netEarnings = payments
    .filter((p) => p.status === PAYMENT_STATUSES.COMPLETED)
    .reduce((sum, p) => sum + (Number(p.provider_amount || p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Verification Banner if not APPROVED */}
      {docStatus !== PROVIDER_DOC_STATUSES.APPROVED && (
        <div className="p-4 rounded-xl bg-[#F5F1ED] border border-[#8C6D53]/40 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <strong className="text-sm text-[#374151] block">
              {docStatus === PROVIDER_DOC_STATUSES.REJECTED
                ? isAr
                  ? "تم رفض مستندات التوثيق — يرجى إعادة الرفع"
                  : "Verification Documents Rejected — Action Required"
                : isAr
                ? "حسابك بانتظار اعتماد مستندات التوثيق من الإدارة"
                : "Account Verification Pending Moderator Approval"}
            </strong>
            <span className="text-xs text-[#4B5563]">
              {isAr
                ? "لن يظهر ملفك في نتائج البحث للعملاء إلا بعد رفع واعتماد بطاقة الهوية أو السجل التجاري."
                : "Your profile remains hidden from client searches until your verification documents are approved."}
            </span>
          </div>
          <Link to="/provider/portfolio" className="sh-btn sh-btn--bronze !min-h-9 !text-xs">
            {isAr ? "إدارة مستندات التوثيق" : "Upload Verification Docs"}
          </Link>
        </div>
      )}

      {/* Provider Header Card */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
              {isWorker
                ? isAr
                  ? "مساحة عمل الفني المستقل"
                  : "INDEPENDENT WORKER STUDIO"
                : isAr
                ? "مساحة عمل شركة المقاولات"
                : "CONTRACTING COMPANY STUDIO"}
            </span>
            <Badge status={docStatus} lang={lang} />
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#374151] mt-1 mb-0">
            {provider.name || `${user?.fname || ""} ${user?.lname || ""}`}
          </h1>
          <p className="text-xs text-[#6B7280] mt-1 mb-0">
            {user?.city} · ★ {Number(provider.avg_rating || 0).toFixed(1)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isWorker && (
            <div className="inline-flex rounded-lg border border-[#E2E0DC] p-0.5 bg-[#F7F6F3]">
              <button
                type="button"
                disabled={updatingAvail}
                onClick={() => handleToggleAvailability("AVAILABLE")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  availability === "AVAILABLE"
                    ? "bg-[#2E6F5E] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                {isAr ? "متاح للعمل" : "Available"}
              </button>
              <button
                type="button"
                disabled={updatingAvail}
                onClick={() => handleToggleAvailability("BUSY")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  availability === "BUSY"
                    ? "bg-[#9E4747] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                {isAr ? "مشغول" : "Busy"}
              </button>
            </div>
          )}

          <Link to="/jobs" className="sh-btn sh-btn--bronze">
            {isAr ? "تصفح المشاريع المفتوحة" : "Browse Open Jobs"}
          </Link>
        </div>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {/* 4 Architectural KPI Metric Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="sh-card space-y-2">
              <div className="sh-skeleton h-3.5 w-1/2" />
              <div className="sh-skeleton h-7 w-2/3" />
            </div>
          ))}
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "صافي المستحقات المحصلة" : "Net Collected Earnings"}
            </span>
            <div className="text-2xl font-bold text-[#2E6F5E] mt-1.5 tabular-nums">
              {formatCurrency(netEarnings, "EGP")}
            </div>
            <Link to="/payments" className="text-[11px] text-[#8C6D53] font-bold hover:underline">
              {isAr ? "سجل المدفوعات ←" : "View ledger →"}
            </Link>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "العقود الجارية" : "Active Contracts"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {activeContractsCount}
            </div>
            <Link to="/contracts" className="text-[11px] text-[#8C6D53] font-bold hover:underline">
              {isAr ? "إدارة المراحل ←" : "Manage milestones →"}
            </Link>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "دعوات مباشرة جديدة" : "Direct Invitations"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {pendingInvitesCount}
            </div>
            <Link
              to="/provider/invitations"
              className="text-[11px] text-[#8C6D53] font-bold hover:underline"
            >
              {isAr ? "عرض الدعوات ←" : "Open invitations →"}
            </Link>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "مشاريع مكتملة" : "Completed Contracts"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {completedContractsCount}
            </div>
            <Link
              to="/provider/portfolio"
              className="text-[11px] text-[#8C6D53] font-bold hover:underline"
            >
              {isAr ? "إضافة لمعرض الأعمال ←" : "Update portfolio →"}
            </Link>
          </div>
        </section>
      )}

      {/* Recommended Jobs for Provider's Trades */}
      <section className="sh-card space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#374151] m-0">
              {isAr
                ? "مشاريع مقترحة مطابقة لتخصصاتك"
                : "Recommended Projects Matching Your Trades"}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5 mb-0">
              {isAr
                ? "مرتبة حسب المدينة وتطابق التخصصات الفنية"
                : "Ranked by city proximity and trade overlap"}
            </p>
          </div>
          <Link to="/jobs" className="text-xs font-bold text-[#8C6D53] hover:underline">
            {isAr ? "عرض كافة المشاريع" : "All Open Jobs"}
          </Link>
        </div>

        {recommendedJobs.length === 0 ? (
          <p className="text-xs text-[#6B7280] py-4 m-0">
            {isAr
              ? "لا توجد مشاريع مقترحة حالياً. تصفح جميع المشاريع المتاحة لتقديم عروضك."
              : "No tailored recommendations right now. Browse all open jobs to submit a proposal."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedJobs.slice(0, 4).map((post) => (
              <div
                key={post.post_id}
                className="p-4 rounded-xl bg-[#F7F6F3] border border-[#E2E0DC] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#8C6D53]">
                      {post.location} · {post.property_type}
                    </span>
                    <span className="text-xs font-bold text-[#374151] tabular-nums">
                      {post.budget ? formatCurrency(post.budget, "EGP") : ""}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#374151] m-0">{post.title}</h3>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(post.trades || []).map((t, i) => (
                      <span key={i} className="sh-tag !text-[11px]">
                        {getTradeLabel(typeof t === "string" ? t : t.type, lang)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-[#E2E0DC]">
                  <Link
                    to={`/provider/jobs/${post.post_id}/apply`}
                    className="sh-btn sh-btn--bronze !min-h-8 !px-3 !text-xs"
                  >
                    {isAr ? "تقديم عرض ومراحل" : "Submit Bid"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}