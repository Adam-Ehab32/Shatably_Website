import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { jobService } from "../../services/jobService.js";
import { applicationService } from "../../services/applicationService.js";
import { contractService } from "../../services/contractService.js";
import { paymentService } from "../../services/paymentService.js";
import {
  JOB_POST_STATUSES,
  APPLICATION_STATUSES,
  CONTRACT_STATUSES,
  MILESTONE_STATUSES,
  PAYMENT_STATUSES,
} from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ClientDashboard() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [posts, setPosts] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorAlert(null);

    Promise.all([
      jobService.list({ limit: 20 }),
      applicationService.list({ limit: 20 }),
      contractService.list({ limit: 20 }),
      paymentService.list({ limit: 20 }),
    ])
      .then(([postsRes, appsRes, contractsRes, paymentsRes]) => {
        if (!active) return;
        setPosts(postsRes?.data?.items || postsRes?.items || []);
        setProposals(appsRes?.data?.items || appsRes?.items || []);
        setContracts(contractsRes?.data?.items || contractsRes?.items || []);
        setPayments(paymentsRes?.data?.items || paymentsRes?.items || []);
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

  const openPostsCount = posts.filter((p) => p.status === JOB_POST_STATUSES.OPEN).length;
  const pendingProposalsCount = proposals.filter(
    (a) => a.status === APPLICATION_STATUSES.PENDING
  ).length;
  const activeContracts = contracts.filter(
    (c) => c.status === CONTRACT_STATUSES.ACTIVE
  );

  // Milestone completion count across contracts
  const allMilestones = contracts.flatMap((c) => c.milestones || []);
  const completedMilestones = allMilestones.filter(
    (m) => m.status === MILESTONE_STATUSES.COMPLETED
  ).length;
  const submittedMilestones = allMilestones.filter(
    (m) => m.status === MILESTONE_STATUSES.SUBMITTED
  ).length;

  // Financial summary
  const totalContractValue = contracts.reduce(
    (sum, c) => sum + (Number(c.total_amount || c.agreed_amount) || 0),
    0
  );
  const unpaidCount = payments.filter(
    (p) => p.status === PAYMENT_STATUSES.UNPAID
  ).length;

  return (
    <div className="space-y-6">
      {/* Studio Welcome Header */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "مساحة عمل العميل" : "CLIENT WORKSPACE"}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#374151] mt-1 mb-0">
            {isAr
              ? `مرحباً، ${user?.fname || "عميل شطبلي"}`
              : `Welcome back, ${user?.fname || "Client"}`}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1 mb-0">
            {isAr
              ? "تابع مشاريع التشطيب المفتوحة، العروض المقدمة، ومراحل التنفيذ والمدفوعات."
              : "Monitor open finishing jobs, incoming bids, active contracts, and milestone approvals."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/providers" className="sh-btn">
            {isAr ? "استكشاف الفنيين" : "Invite Providers"}
          </Link>
          <Link to="/jobs" className="sh-btn sh-btn--bronze">
            {isAr ? "+ نشر مشروع جديد" : "+ Post New Job"}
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
              {isAr ? "المشاريع المفتوحة / النشطة" : "Open & Active Projects"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {openPostsCount + activeContracts.length}
            </div>
            <span className="text-[11px] text-[#8C6D53] font-semibold">
              {isAr
                ? `${openPostsCount} بانتظار العروض · ${activeContracts.length} قيد التنفيذ`
                : `${openPostsCount} open · ${activeContracts.length} active`}
            </span>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "عروض بانتظار المراجعة" : "Pending Proposals"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {pendingProposalsCount}
            </div>
            <Link to="/proposals" className="text-[11px] text-[#8C6D53] font-bold hover:underline">
              {isAr ? "مراجعة العروض ←" : "Review bids →"}
            </Link>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "مراحل التنفيذ المنجزة" : "Verified Milestones"}
            </span>
            <div className="text-2xl font-bold text-[#2E6F5E] mt-1.5 tabular-nums">
              {completedMilestones} / {allMilestones.length}
            </div>
            <span className="text-[11px] text-[#4B5563] font-semibold">
              {submittedMilestones > 0
                ? isAr
                  ? `${submittedMilestones} مرحلة بانتظار اعتمادك`
                  : `${submittedMilestones} awaiting your sign-off`
                : isAr
                ? "لا توجد مراحل معلقة"
                : "All caught up"}
            </span>
          </div>

          <div className="sh-card">
            <span className="text-xs font-semibold text-[#6B7280]">
              {isAr ? "إجمالي قيمة العقود" : "Contracted Volume"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1.5 tabular-nums">
              {formatCurrency(totalContractValue, "EGP")}
            </div>
            <span className="text-[11px] text-[#6B7280] font-semibold">
              {unpaidCount > 0
                ? isAr
                  ? `${unpaidCount} دفعة مستحقة السداد`
                  : `${unpaidCount} unpaid invoice(s)`
                : isAr
                ? "السجل المالي منتظم"
                : "Ledger up to date"}
            </span>
          </div>
        </section>
      )}

      {/* Two-Column Action & Recent Projects Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Job Posts */}
        <section className="sh-card lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
            <h2 className="text-base font-bold text-[#374151] m-0">
              {isAr ? "أحدث المشاريع المنشورة" : "Recent Job Posts"}
            </h2>
            <Link to="/jobs" className="text-xs font-bold text-[#8C6D53] hover:underline">
              {isAr ? "عرض الكل" : "View All"}
            </Link>
          </div>

          {posts.length === 0 ? (
            <p className="text-xs text-[#6B7280] py-4 m-0">
              {isAr
                ? "لم تقم بنشر أي مشروع بعد. ابدأ بنشر مشروعك الأول لاستقبال عروض الفنيين."
                : "No job posts yet. Publish your first project to receive provider proposals."}
            </p>
          ) : (
            <div className="space-y-3">
              {posts.slice(0, 4).map((post) => (
                <div
                  key={post.post_id}
                  className="p-3.5 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#374151] truncate m-0">
                      {post.title}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-0.5 mb-0 tabular-nums">
                      {post.location} ·{" "}
                      {post.budget
                        ? formatCurrency(post.budget, "EGP")
                        : isAr
                        ? "مفتوح للعروض"
                        : "Open Budget"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={post.status} lang={lang} />
                    <Link
                      to={`/proposals?postId=${post.post_id}`}
                      className="sh-btn !min-h-8 !px-2.5 !text-xs"
                    >
                      {isAr ? "العروض" : "Proposals"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Contracts & Quick Actions */}
        <section className="sh-card lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
            <h2 className="text-base font-bold text-[#374151] m-0">
              {isAr ? "العقود الجارية" : "Active Contracts"}
            </h2>
            <Link to="/contracts" className="text-xs font-bold text-[#8C6D53] hover:underline">
              {isAr ? "إدارة العقود" : "Manage"}
            </Link>
          </div>

          {contracts.length === 0 ? (
            <p className="text-xs text-[#6B7280] py-4 m-0">
              {isAr
                ? "لا توجد عقود نشطة حالياً. قبولك لأي عرض ينشئ عقداً تلقائياً."
                : "No contracts yet. Accepting a proposal automatically creates a milestone contract."}
            </p>
          ) : (
            <div className="space-y-3">
              {contracts.slice(0, 3).map((c) => (
                <div
                  key={c.contract_id}
                  className="p-3.5 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-[#374151] truncate">
                      {c.jobPost?.title || `Contract #${String(c.contract_id).slice(0, 8)}`}
                    </strong>
                    <Badge status={c.status} lang={lang} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                    <span>
                      {formatCurrency(c.total_amount || c.agreed_amount || 0, "EGP")}
                    </span>
                    {c.created_at && (
                      <span>{formatDate(c.created_at, isAr ? "ar-EG" : "en-US")}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E0DC] grid grid-cols-2 gap-2">
            <Link to="/milestones" className="sh-btn !min-h-9 !text-xs">
              {isAr ? "اعتماد المراحل" : "Verify Milestones"}
            </Link>
            <Link to="/payments" className="sh-btn !min-h-9 !text-xs">
              {isAr ? "إثباتات الدفع" : "Payment Proofs"}
            </Link>
            <Link to="/messages" className="sh-btn !min-h-9 !text-xs">
              {isAr ? "غرف المحادثة" : "Job Messages"}
            </Link>
            <Link to="/activity" className="sh-btn !min-h-9 !text-xs">
              {isAr ? "الإشعارات والتقييم" : "Activity & Reviews"}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}