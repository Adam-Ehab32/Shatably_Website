import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { jobService } from "../../services/jobService.js";
import { applicationService } from "../../services/applicationService.js";
import { getTradeLabel } from "../../constants/trades.js";
import { formatCurrency } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";


function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function ApplyJobPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [post, setPost] = useState(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [startDate, setStartDate] = useState(() => todayIso());
  const [duration, setDuration] = useState("21 days");
  const [message, setMessage] = useState("");
  const [milestones, setMilestones] = useState([
    {
      title: isAr ? "المرحلة الأولى: التأسيس والتجهيز" : "Phase 1: Preparation & Rough-in",
      description: "",
      amount: "",
      due_date: todayIso(),
    },
  ]);

  useEffect(() => {
    if (!jobId) return;
    setLoadingPost(true);
    jobService
      .getById(jobId)
      .then((res) => {
        const data = res?.data?.post || res?.data || res;
        setPost(data);
      })
      .catch((err) => {
        setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
      })
      .finally(() => setLoadingPost(false));
  }, [jobId, lang]);

  const totalBid = milestones.reduce(
    (sum, m) => sum + (Number(m.amount) || 0),
    0
  );

  const addMilestone = () => {
    if (milestones.length >= 20) return;
    setMilestones((prev) => [
      ...prev,
      {
        title: isAr
          ? `المرحلة ${prev.length + 1}: أعمال التشطيب`
          : `Phase ${prev.length + 1}: Finishing Works`,
        description: "",
        amount: "",
        due_date: startDate || todayIso(),
      },
    ]);
  };

  const updateMilestone = (index, field, value) => {
    setMilestones((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const removeMilestone = (index) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);

    if (totalBid <= 0) {
      setErrorAlert({
        title: isAr ? "قيمة العرض غير صالحة" : "Invalid Bid Amount",
        cause: isAr
          ? "يجب أن يكون إجمالي قيمة المراحل أكبر من صفر."
          : "Total milestone amounts must be greater than zero.",
      });
      return;
    }

    const hasPastMilestone = milestones.some(
      (m) => m.due_date && startDate && m.due_date < startDate
    );
    if (hasPastMilestone) {
      setErrorAlert({
        title: isAr ? "تاريخ مرحلة غير صحيح" : "Invalid Milestone Date",
        cause: isAr
          ? "تاريخ تسليم كل مرحلة يجب أن يكون في نفس يوم بدء المشروع أو بعده."
          : "Every milestone due date must be on or after the project start date.",
      });
      return;
    }

    try {
      setSubmitting(true);
      await applicationService.create(jobId, {
        bid: Number(totalBid.toFixed(2)),
        start_date: startDate,
        duration: duration.trim(),
        ...(message.trim() ? { message: message.trim() } : {}),
        milestones: milestones.map((m) => ({
          title: m.title.trim(),
          ...(m.description.trim() ? { description: m.description.trim() } : {}),
          amount: Number(m.amount),
          due_date: m.due_date,
        })),
      });

      navigate("/proposals", { replace: true });
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Job Context Card */}
      <section className="sh-card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "تقديم عرض فني ومالي" : "SUBMIT MILESTONE PROPOSAL"}
          </span>
          <Link to="/jobs" className="text-xs font-semibold text-[#6B7280] hover:text-[#374151]">
            {isAr ? "← العودة للمشاريع" : "← Back to Jobs"}
          </Link>
        </div>

        {loadingPost ? (
          <div className="sh-skeleton h-12 w-2/3" />
        ) : post ? (
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#374151] m-0">{post.title}</h1>
            <p className="text-xs text-[#6B7280] m-0 tabular-nums">
              {post.property_type} · {post.location}
              {post.budget
                ? ` · ${isAr ? "الميزانية التقديرية: " : "Client Budget: "}${formatCurrency(
                    post.budget,
                    "EGP"
                  )}`
                : ""}
            </p>
            {Array.isArray(post.trades) && post.trades.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.trades.map((t, idx) => (
                  <span key={idx} className="sh-tag">
                    {getTradeLabel(typeof t === "string" ? t : t.type, lang)}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* Proposal & Milestones Form */}
      <form onSubmit={handleSubmit} className="sh-card space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {isAr ? "تاريخ بدء التنفيذ" : "Proposed Start Date"}
            </span>
            <input
              type="date"
              required
              min={todayIso()}
              className="sh-input tabular-nums"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#4B5563]">
              {isAr ? "مدة التنفيذ الإجمالية" : "Estimated Duration"}
            </span>
            <input
              type="text"
              required
              maxLength={50}
              className="sh-input"
              placeholder={isAr ? "مثال: 30 يوم عمل" : "e.g. 30 days"}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </label>

          <div className="p-3 rounded-lg bg-[#F5F1ED] border border-[#8C6D53]/30 flex flex-col justify-center">
            <span className="text-[11px] font-semibold text-[#6B7280]">
              {isAr ? "إجمالي قيمة العرض (مجموع المراحل)" : "Total Bid (Sum of Milestones)"}
            </span>
            <strong className="text-lg font-bold text-[#374151] tabular-nums">
              {formatCurrency(totalBid, "EGP")}
            </strong>
          </div>
        </div>

        {/* Milestones Builder */}
        <div className="space-y-3 pt-2 border-t border-[#E2E0DC]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#374151] m-0">
                {isAr
                  ? "جدول مراحل التنفيذ والدفعات (بحد أقصى 20 مرحلة)"
                  : "Execution Milestones & Payment Schedule"}
              </h2>
              <p className="text-xs text-[#6B7280] m-0">
                {isAr
                  ? "تُحسب قيمة العرض الإجمالية تلقائياً من مجموع مبالغ المراحل."
                  : "Your total bid is automatically calculated as the exact sum of all milestones."}
              </p>
            </div>
            <button
              type="button"
              onClick={addMilestone}
              className="sh-btn !min-h-9 !px-3 !text-xs"
            >
              {isAr ? "+ إضافة مرحلة" : "+ Add Milestone"}
            </button>
          </div>

          <div className="space-y-3">
            {milestones.map((m, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F7F6F3] border border-[#E2E0DC] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#8C6D53] tabular-nums">
                    {isAr ? `المرحلة #${idx + 1}` : `Milestone #${idx + 1}`}
                  </span>
                  {milestones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMilestone(idx)}
                      className="text-xs font-semibold text-[#9E4747] hover:underline cursor-pointer"
                    >
                      {isAr ? "حذف المرحلة" : "Remove"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <label className="block space-y-1 sm:col-span-6">
                    <span className="text-[11px] font-semibold text-[#4B5563]">
                      {isAr ? "عنوان المرحلة" : "Milestone Title"}
                    </span>
                    <input
                      required
                      maxLength={150}
                      className="sh-input"
                      value={m.title}
                      onChange={(e) => updateMilestone(idx, "title", e.target.value)}
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-3">
                    <span className="text-[11px] font-semibold text-[#4B5563]">
                      {isAr ? "المبلغ (ج.م)" : "Amount (EGP)"}
                    </span>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      className="sh-input tabular-nums"
                      value={m.amount}
                      onChange={(e) => updateMilestone(idx, "amount", e.target.value)}
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-3">
                    <span className="text-[11px] font-semibold text-[#4B5563]">
                      {isAr ? "تاريخ التسليم" : "Due Date"}
                    </span>
                    <input
                      type="date"
                      required
                      min={startDate || todayIso()}
                      className="sh-input tabular-nums"
                      value={m.due_date}
                      onChange={(e) => updateMilestone(idx, "due_date", e.target.value)}
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-12">
                    <span className="text-[11px] font-semibold text-[#4B5563]">
                      {isAr ? "وصف الأعمال في هذه المرحلة (اختياري)" : "Deliverables Description (optional)"}
                    </span>
                    <input
                      maxLength={2000}
                      className="sh-input"
                      value={m.description}
                      onChange={(e) =>
                        updateMilestone(idx, "description", e.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#4B5563]">
            {isAr ? "رسالة العرض للعميل (اختياري)" : "Cover Note to Client (optional)"}
          </span>
          <textarea
            rows={3}
            maxLength={2000}
            className="sh-textarea"
            placeholder={
              isAr
                ? "اشرح خطة العمل، الخامات المشمولة، وضمان التنفيذ..."
                : "Outline your execution approach, materials scope, and workmanship guarantee..."
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

        <div className="flex justify-end gap-3 pt-2 border-t border-[#E2E0DC]">
          <Link to="/jobs" className="sh-btn">
            {isAr ? "إلغاء" : "Cancel"}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="sh-btn sh-btn--bronze"
          >
            {submitting
              ? isAr
                ? "جاري إرسال العرض..."
                : "Submitting Proposal..."
              : isAr
              ? "إرسال العرض والمراحل"
              : "Submit Proposal"}
          </button>
        </div>
      </form>
    </div>
  );
}