import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { paymentService } from "../../services/paymentService.js";
import { ROLES, normalizeRole } from "../../constants/roles.js";
import { PAYMENT_STATUSES } from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function PaymentsPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const role = normalizeRole(user);
  const isClient = role === ROLES.CLIENT;
  const isAdmin = role === ROLES.ADMIN;

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await paymentService.list({ limit: 40 });
      setPayments(res?.data?.items || res?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleUploadProof = async (paymentId, file) => {
    if (!file) return;
    try {
      setUploadingId(paymentId);
      setErrorAlert(null);
      await paymentService.uploadProof(paymentId, file);
      loadPayments();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setUploadingId(null);
    }
  };

  const totalAmount = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const completedAmount = payments
    .filter((p) => p.status === PAYMENT_STATUSES.COMPLETED)
    .reduce((sum, p) => sum + (Number(p.provider_amount || p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "السجل المالي وإثباتات التحويل" : "FINANCIAL LEDGER & PROOFS"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "المدفوعات ومستحقات المراحل" : "Milestone Payments Ledger"}
          </h1>
          <p className="text-xs text-[#6B7280] mt-1 mb-0">
            {isAr
              ? "يتم إصدار فاتورة الدفع تلقائياً عند اعتماد العميل لكل مرحلة مكتملة."
              : "Invoices are generated automatically upon client milestone sign-off."}
          </p>
        </div>

        <div className="flex items-center gap-4 tabular-nums">
          <div className="px-3.5 py-2 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC]">
            <span className="text-[11px] text-[#6B7280] block">
              {isAr ? "إجمالي الفواتير" : "Total Volume"}
            </span>
            <strong className="text-sm font-bold text-[#374151]">
              {formatCurrency(totalAmount, "EGP")}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-[#EEF5F2] border border-[#2E6F5E]/25">
            <span className="text-[11px] text-[#2E6F5E] block">
              {isAr ? "المعتمد والمحصل" : "Verified Settled"}
            </span>
            <strong className="text-sm font-bold text-[#2E6F5E]">
              {formatCurrency(completedAmount, "EGP")}
            </strong>
          </div>
        </div>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="sh-skeleton h-48 w-full" />
      ) : payments.length === 0 ? (
        <div className="sh-card text-center py-12 text-sm text-[#6B7280]">
          {isAr
            ? "لا توجد مستحقات أو مدفوعات مسجلة حتى الآن."
            : "No payment records generated yet."}
        </div>
      ) : (
        <div className="sh-card !p-0 overflow-x-auto">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F6F3] border-b border-[#E2E0DC] text-xs font-bold text-[#4B5563]">
                <th className="py-3 px-4 text-start">
                  {isAr ? "المرحلة / العقد" : "Milestone / Contract"}
                </th>
                <th className="py-3 px-4 text-start">
                  {isAr ? "المبلغ الإجمالي" : "Gross Amount"}
                </th>
                <th className="py-3 px-4 text-start">
                  {isAr ? "صافي مقدم الخدمة" : "Provider Net"}
                </th>
                <th className="py-3 px-4 text-start">
                  {isAr ? "الحالة" : "Status"}
                </th>
                <th className="py-3 px-4 text-start">
                  {isAr ? "التاريخ" : "Date"}
                </th>
                <th className="py-3 px-4 text-end">
                  {isAr ? "الإجراء / الإيصال" : "Proof / Action"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0DC] tabular-nums">
              {payments.map((pay) => {
                const payId = pay.payment_id || pay.id;
                const canUpload =
                  isClient &&
                  (pay.status === PAYMENT_STATUSES.UNPAID ||
                    pay.status === PAYMENT_STATUSES.REJECTED);

                return (
                  <tr key={payId} className="hover:bg-[#F7F6F3]/60">
                    <td className="py-3.5 px-4 font-semibold text-[#374151]">
                      {pay.milestone?.title || `Payment #${String(payId).slice(0, 8)}`}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#374151]">
                      {formatCurrency(pay.amount, "EGP")}
                    </td>
                    <td className="py-3.5 px-4 text-[#2E6F5E] font-semibold">
                      {formatCurrency(pay.provider_amount || pay.amount, "EGP")}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={pay.status} lang={lang} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B7280]">
                      {formatDate(pay.created_at, isAr ? "ar-EG" : "en-US")}
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      {canUpload ? (
                        <label className="sh-btn sh-btn--bronze !min-h-8 !px-3 !text-xs cursor-pointer">
                          <span>
                            {uploadingId === payId
                              ? isAr
                                ? "جاري الرفع..."
                                : "Uploading..."
                              : isAr
                              ? "رفع إيصال التحويل"
                              : "Upload Transfer Proof"}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            hidden
                            disabled={uploadingId === payId}
                            onChange={(e) =>
                              handleUploadProof(payId, e.target.files?.[0])
                            }
                          />
                        </label>
                      ) : (isClient || isAdmin) &&
                        pay.status !== PAYMENT_STATUSES.UNPAID ? (
                        <a
                          href={paymentService.getProofUrl(payId)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-[#8C6D53] hover:underline"
                        >
                          {isAr ? "عرض الإيصال المرفق" : "View Proof"}
                        </a>
                      ) : (
                        <span className="text-xs text-[#6B7280]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}