import { useCallback, useEffect, useState } from "react";
import { providerService } from "../../services/providerService.js";
import { paymentService } from "../../services/paymentService.js";
import { PROVIDER_DOC_STATUSES, PAYMENT_STATUSES } from "../../constants/statuses.js";
import { formatCurrency } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function AdminApprovalsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [pendingProviders, setPendingProviders] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadQueues = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const [provRes, payRes] = await Promise.all([
        providerService.list({
          doc_status: PROVIDER_DOC_STATUSES.PENDING,
          limit: 30,
        }),
        paymentService.list({
          status: PAYMENT_STATUSES.PENDING_VERIFICATION,
          limit: 30,
        }),
      ]);
      setPendingProviders(provRes?.data?.items || provRes?.items || []);
      setPendingPayments(payRes?.data?.items || payRes?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  const handleProviderDecision = async (providerId, status) => {
    try {
      await providerService.updateDocStatus(providerId, { status });
      loadQueues();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  const handlePaymentDecision = async (paymentId, status) => {
    try {
      await paymentService.updateStatus(paymentId, { status });
      loadQueues();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  return (
    <div className="space-y-6">
      <section className="sh-card">
        <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
          {isAr ? "قائمة المراجعة والاعتماد" : "VERIFICATION QUEUES"}
        </span>
        <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
          {isAr
            ? "اعتماد وثائق مقدمي الخدمات وإيصالات الدفع"
            : "Provider Credentials & Payment Proofs Queue"}
        </h1>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {/* Queue 1: Provider Documents */}
      <section className="sh-card space-y-4">
        <h2 className="text-base font-bold text-[#374151] m-0 pb-3 border-b border-[#E2E0DC]">
          {isAr
            ? `وثائق مقدمي الخدمات بانتظار المراجعة (${pendingProviders.length})`
            : `Pending Provider Verifications (${pendingProviders.length})`}
        </h2>

        {loading ? (
          <div className="sh-skeleton h-24 w-full" />
        ) : pendingProviders.length === 0 ? (
          <p className="text-xs text-[#6B7280] m-0">
            {isAr
              ? "لا توجد طلبات توثيق معلقة حالياً."
              : "No pending provider verification documents."}
          </p>
        ) : (
          <div className="space-y-3">
            {pendingProviders.map((prov) => (
              <div
                key={prov.u_id}
                className="p-4 rounded-xl bg-[#F7F6F3] border border-[#E2E0DC] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <strong className="text-sm text-[#374151] block">
                    {prov.name || `${prov.fname} ${prov.lname}`}
                  </strong>
                  <span className="text-xs text-[#6B7280]">
                    {prov.city} · {prov.provider_type}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleProviderDecision(prov.u_id, PROVIDER_DOC_STATUSES.APPROVED)
                    }
                    className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                  >
                    {isAr ? "اعتماد الحساب" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleProviderDecision(prov.u_id, PROVIDER_DOC_STATUSES.REJECTED)
                    }
                    className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                  >
                    {isAr ? "رفض" : "Reject"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Queue 2: Payment Transfer Proofs */}
      <section className="sh-card space-y-4">
        <h2 className="text-base font-bold text-[#374151] m-0 pb-3 border-b border-[#E2E0DC]">
          {isAr
            ? `إيصالات التحويل بانتظار المراجعة (${pendingPayments.length})`
            : `Pending Payment Transfer Proofs (${pendingPayments.length})`}
        </h2>

        {loading ? (
          <div className="sh-skeleton h-24 w-full" />
        ) : pendingPayments.length === 0 ? (
          <p className="text-xs text-[#6B7280] m-0">
            {isAr
              ? "لا توجد إيصالات دفع معلقة حالياً."
              : "No pending payment proofs awaiting verification."}
          </p>
        ) : (
          <div className="space-y-3">
            {pendingPayments.map((pay) => {
              const payId = pay.payment_id || pay.id;
              return (
                <div
                  key={payId}
                  className="p-4 rounded-xl bg-[#F7F6F3] border border-[#E2E0DC] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-[#374151]">
                        {pay.milestone?.title || `Payment #${String(payId).slice(0, 8)}`}
                      </strong>
                      <Badge status={pay.status} lang={lang} />
                    </div>
                    <span className="text-xs font-bold text-[#8C6D53] tabular-nums block">
                      {formatCurrency(pay.amount, "EGP")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={paymentService.getProofUrl(payId)}
                      target="_blank"
                      rel="noreferrer"
                      className="sh-btn !min-h-9 !text-xs"
                    >
                      {isAr ? "فتح الإيصال" : "Inspect Proof"}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handlePaymentDecision(payId, PAYMENT_STATUSES.COMPLETED)
                      }
                      className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                    >
                      {isAr ? "تأكيد الدفع" : "Approve Payment"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handlePaymentDecision(payId, PAYMENT_STATUSES.REJECTED)
                      }
                      className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                    >
                      {isAr ? "رفض الإيصال" : "Reject Proof"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}