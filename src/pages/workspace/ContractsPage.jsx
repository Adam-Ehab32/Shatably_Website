import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { contractService } from "../../services/contractService.js";
import { chatService } from "../../services/chatService.js";
import { reviewService } from "../../services/reviewService.js";
import { ROLES, normalizeRole } from "../../constants/roles.js";
import { CONTRACT_STATUSES, MILESTONE_STATUSES } from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ContractsPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const role = normalizeRole(user);
  const isClient = role === ROLES.CLIENT;
  const isAdmin = role === ROLES.ADMIN;

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  // Post-Completion Review Modal (Client only on COMPLETED contract)
  const [reviewContract, setReviewContract] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadContracts = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await contractService.list({ limit: 30 });
      setContracts(res?.data?.items || res?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  const handleOpenChat = async (counterpartId) => {
    if (!counterpartId) return;
    try {
      await chatService.openChat({ user_id: counterpartId });
      window.location.href = "/messages";
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  const handleAdminContractStatus = async (contractId, status) => {
    try {
      await contractService.updateStatus(contractId, status);
      loadContracts();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewContract) return;
    try {
      setSubmittingReview(true);
      await reviewService.create(reviewContract.contract_id, {
        rating: Number(rating),
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      setReviewContract(null);
      setComment("");
      setRating(5);
      setSuccessMsg(
        isAr
          ? "تم نشر تقييمك بنجاح وتحديث تقييم مقدم الخدمة."
          : "Your review has been published and the provider's rating updated."
      );
      loadContracts();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "العقود التنفيذية والالتزامات" : "ARCHITECTURAL CONTRACTS"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "العقود النشطة والمكتملة" : "Contracts & Execution Agreements"}
          </h1>
        </div>
        <Link to="/milestones" className="sh-btn sh-btn--bronze">
          {isAr ? "متابعة وتحديث المراحل" : "Open Milestone Tracker"}
        </Link>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {successMsg && (
        <div className="px-4 py-3 rounded-lg bg-[#EEF5F2] border border-[#2E6F5E]/30 text-[#2E6F5E] text-sm font-semibold">
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="sh-card space-y-3">
              <div className="sh-skeleton h-5 w-1/2" />
              <div className="sh-skeleton h-16 w-full" />
            </div>
          ))}
        </div>
      ) : contracts.length === 0 ? (
        <div className="sh-card text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#374151] m-0">
            {isAr ? "لا توجد عقود مسجلة حتى الآن" : "No contracts recorded yet"}
          </p>
          <p className="text-xs text-[#6B7280] m-0">
            {isAr
              ? "يتم إنشاء العقد تلقائياً فور قبول العميل لأحد العروض المقدمة."
              : "Contracts are automatically created as soon as a proposal is accepted."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {contracts.map((contract) => {
            const cId = contract.contract_id;
            const milestones = Array.isArray(contract.milestones)
              ? contract.milestones
              : [];
            const doneCount = milestones.filter(
              (m) => m.status === MILESTONE_STATUSES.COMPLETED
            ).length;
            const pct =
              milestones.length > 0
                ? Math.round((doneCount / milestones.length) * 100)
                : 0;

            const counterpartId = isClient
              ? contract.provider_id || contract.provider?.u_id
              : contract.client_id || contract.jobPost?.posted_by;

            return (
              <article key={cId} className="sh-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-[#374151] m-0">
                        {contract.jobPost?.title ||
                          `Contract #${String(cId).slice(0, 8)}`}
                      </h2>
                      <Badge status={contract.status} lang={lang} />
                    </div>
                    <p className="text-xs text-[#6B7280] m-0 tabular-nums">
                      {isAr ? "القيمة الإجمالية: " : "Agreed Amount: "}
                      <strong className="text-[#374151]">
                        {formatCurrency(
                          contract.total_amount || contract.agreed_amount || 0,
                          "EGP"
                        )}
                      </strong>{" "}
                      · {isAr ? "المراحل المنجزة: " : "Milestones: "}
                      <strong>
                        {doneCount}/{milestones.length} ({pct}%)
                      </strong>
                      {contract.created_at &&
                        ` · ${formatDate(contract.created_at, isAr ? "ar-EG" : "en-US")}`}
                    </p>
                  </div>

                  {/* Progress Pill */}
                  <div className="w-full sm:w-44 space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-[#6B7280] tabular-nums">
                      <span>{isAr ? "نسبة الإنجاز" : "Completion"}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1EFEA] overflow-hidden">
                      <div
                        className="h-full bg-[#2E6F5E] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-[#E2E0DC] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/milestones?contractId=${cId}`}
                      className="sh-btn sh-btn--primary !min-h-9 !text-xs"
                    >
                      {isAr ? "عرض وإدارة المراحل" : "Manage Milestones"}
                    </Link>

                    {!isAdmin && counterpartId && (
                      <button
                        type="button"
                        onClick={() => handleOpenChat(counterpartId)}
                        className="sh-btn !min-h-9 !text-xs"
                      >
                        {isAr ? "محادثة الطرف الآخر" : "Message Counterpart"}
                      </button>
                    )}

                    {isClient &&
                      contract.status === CONTRACT_STATUSES.COMPLETED &&
                      !contract.review && (
                        <button
                          type="button"
                          onClick={() => setReviewContract(contract)}
                          className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                        >
                          {isAr ? "★ تقييم مقدم الخدمة" : "★ Rate & Review Provider"}
                        </button>
                      )}
                  </div>

                  {isAdmin && contract.status === CONTRACT_STATUSES.ACTIVE && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminContractStatus(cId, CONTRACT_STATUSES.COMPLETED)
                        }
                        className="sh-btn !min-h-9 !text-xs !text-[#2E6F5E]"
                      >
                        {isAr ? "إنهاء كمكتمل" : "Force Complete"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminContractStatus(cId, CONTRACT_STATUSES.TERMINATED)
                        }
                        className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                      >
                        {isAr ? "فسخ العقد" : "Terminate"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Client Review Modal */}
      {reviewContract && (
        <div className="fixed inset-0 z-50 bg-[#374151]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white border border-[#E2E0DC] rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E0DC] pb-3">
              <h3 className="text-base font-bold text-[#374151] m-0">
                {isAr ? "تقييم جودة التنفيذ" : "Submit Contract Review"}
              </h3>
              <button
                type="button"
                onClick={() => setReviewContract(null)}
                className="sh-btn !min-h-8 !px-2.5 !text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563] block">
                {isAr ? "التقييم العام (من 1 إلى 5 نجوم)" : "Rating (1 to 5 Stars)"}
              </span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`flex-1 py-2 rounded-lg border font-bold text-sm cursor-pointer tabular-nums ${
                      rating >= star
                        ? "bg-[#8C6D53] text-white border-[#8C6D53]"
                        : "bg-[#F7F6F3] text-[#6B7280] border-[#E2E0DC]"
                    }`}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "تعليقك على الالتزام وجودة التشطيب" : "Written Feedback (optional)"}
              </span>
              <textarea
                rows={3}
                maxLength={1000}
                className="sh-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewContract(null)}
                className="sh-btn !min-h-9 !text-xs"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
              >
                {submittingReview
                  ? isAr
                    ? "جاري النشر..."
                    : "Publishing..."
                  : isAr
                  ? "نشر التقييم"
                  : "Publish Review"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}