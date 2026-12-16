import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { contractService } from "../../services/contractService.js";
import { ROLES, normalizeRole } from "../../constants/roles.js";
import { MILESTONE_STATUSES } from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function MilestonesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const role = normalizeRole(user);
  const isClient = role === ROLES.CLIENT;
  const isProvider = role === ROLES.PROVIDER;

  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState(
    searchParams.get("contractId") || ""
  );
  const [activeContract, setActiveContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadContractsList = useCallback(async () => {
    try {
      setLoading(true);
      const res = await contractService.list({ limit: 50 });
      const items = res?.data?.items || res?.items || [];
      setContracts(items);
      if (items.length > 0 && !selectedContractId) {
        setSelectedContractId(items[0].contract_id);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [selectedContractId, lang]);

  const loadContractDetail = useCallback(async () => {
    if (!selectedContractId) {
      setActiveContract(null);
      return;
    }
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await contractService.getById(selectedContractId);
      setActiveContract(res?.data?.contract || res?.data || res);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [selectedContractId, lang]);

  useEffect(() => {
    loadContractsList();
  }, [loadContractsList]);

  useEffect(() => {
    loadContractDetail();
  }, [loadContractDetail]);

  const handleSelectContract = (id) => {
    setSelectedContractId(id);
    setSearchParams(id ? { contractId: id } : {}, { replace: true });
  };

  const handleTransition = async (milestoneId, nextStatus) => {
    if (!selectedContractId) return;
    try {
      setUpdatingId(milestoneId);
      setErrorAlert(null);
      await contractService.updateMilestoneStatus(
        selectedContractId,
        milestoneId,
        nextStatus
      );
      await loadContractDetail();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setUpdatingId(null);
    }
  };

  const milestones = Array.isArray(activeContract?.milestones)
    ? activeContract.milestones
    : [];

  return (
    <div className="space-y-6">
      {/* Header & Contract Selector */}
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "جدول مراحل التنفيذ والاستلام" : "MILESTONE LIFECYCLE"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "متابعة واعتماد مراحل العقد" : "Contract Milestones Tracker"}
          </h1>
        </div>

        {contracts.length > 0 && (
          <select
            className="sh-select max-w-sm"
            value={selectedContractId}
            onChange={(e) => handleSelectContract(e.target.value)}
          >
            {contracts.map((c) => (
              <option key={c.contract_id} value={c.contract_id}>
                {c.jobPost?.title || `Contract #${String(c.contract_id).slice(0, 8)}`}
              </option>
            ))}
          </select>
        )}
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="sh-card space-y-2">
              <div className="sh-skeleton h-5 w-1/3" />
              <div className="sh-skeleton h-12 w-full" />
            </div>
          ))}
        </div>
      ) : !activeContract ? (
        <div className="sh-card text-center py-12 text-sm text-[#6B7280]">
          {isAr
            ? "لا توجد عقود نشطة لعرض مراحلها حالياً."
            : "No contracts available to display milestones."}
        </div>
      ) : (
        <div className="space-y-4">
          {milestones.map((m, idx) => {
            const mId = m.milestone_id || m.id;
            const status = m.status;

            return (
              <article
                key={mId}
                className="sh-card flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-6 h-6 rounded-md bg-[#374151] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                      {idx + 1}
                    </span>
                    <h2 className="text-base font-bold text-[#374151] m-0">
                      {m.title}
                    </h2>
                    <Badge status={status} lang={lang} />
                  </div>

                  {m.description && (
                    <p className="text-xs text-[#4B5563] m-0">{m.description}</p>
                  )}

                  <p className="text-xs text-[#6B7280] m-0 tabular-nums">
                    {isAr ? "قيمة المرحلة: " : "Milestone Value: "}
                    <strong className="text-[#8C6D53]">
                      {formatCurrency(m.amount, "EGP")}
                    </strong>
                    {m.due_date &&
                      ` · ${isAr ? "موعد التسليم: " : "Due: "}${formatDate(
                        m.due_date,
                        isAr ? "ar-EG" : "en-US"
                      )}`}
                  </p>
                </div>

                {/* Role-Specific Lifecycle Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  {isProvider &&
                    (status === MILESTONE_STATUSES.PENDING ||
                      status === MILESTONE_STATUSES.REJECTED) && (
                      <button
                        type="button"
                        disabled={updatingId === mId}
                        onClick={() =>
                          handleTransition(mId, MILESTONE_STATUSES.IN_PROGRESS)
                        }
                        className="sh-btn sh-btn--primary !min-h-9 !text-xs"
                      >
                        {isAr ? "بدء تنفيذ المرحلة" : "Start Milestone"}
                      </button>
                    )}

                  {isProvider && status === MILESTONE_STATUSES.IN_PROGRESS && (
                    <button
                      type="button"
                      disabled={updatingId === mId}
                      onClick={() =>
                        handleTransition(mId, MILESTONE_STATUSES.SUBMITTED)
                      }
                      className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                    >
                      {isAr ? "تسليم المرحلة لاعتماد العميل" : "Submit for Approval"}
                    </button>
                  )}

                  {isClient && status === MILESTONE_STATUSES.SUBMITTED && (
                    <>
                      <button
                        type="button"
                        disabled={updatingId === mId}
                        onClick={() =>
                          handleTransition(mId, MILESTONE_STATUSES.COMPLETED)
                        }
                        className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                      >
                        {isAr ? "اعتماد الاستلام" : "Approve & Complete"}
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === mId}
                        onClick={() =>
                          handleTransition(mId, MILESTONE_STATUSES.REJECTED)
                        }
                        className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                      >
                        {isAr ? "طلب تعديل" : "Request Revision"}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}