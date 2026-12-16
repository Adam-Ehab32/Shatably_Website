import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { contractService } from "../../services/contractService.js";
import { paymentService } from "../../services/paymentService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

export default function MilestonesPage() {
  const { state } = useLocation();
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState(state?.contractId || "");
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [errorAlert, setErrorAlert] = useState(null);

  useEffect(() => {
    let active = true;
    contractService
      .list()
      .then((res) => {
        if (!active) return;
        const items = res?.data?.items || [];
        setContracts(items);
        if (!selectedContractId && items.length > 0) {
          setSelectedContractId(items[0].c_id);
        }
      })
      .catch((err) => {
        if (active) setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
      });
    return () => {
      active = false;
    };
  }, [selectedContractId]);

  const loadContractDetails = useCallback(async () => {
    if (!selectedContractId) {
      setLoading(false);
      return;
    }
    setErrorAlert(null);
    try {
      setLoading(true);
      const res = await contractService.getById(selectedContractId);
      setDetails(res?.data || null);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [selectedContractId]);

  useEffect(() => {
    loadContractDetails();
  }, [loadContractDetails]);

  const handleTransition = async (milestoneId, nextStatus) => {
    setErrorAlert(null);
    try {
      setBusyId(milestoneId);
      await contractService.updateMilestoneStatus(selectedContractId, milestoneId, nextStatus);
      await loadContractDetails();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const handleProofUpload = async (paymentId, file) => {
    if (!file || !paymentId) return;
    setErrorAlert(null);
    try {
      setBusyId(paymentId);
      await paymentService.uploadProof(paymentId, file);
      await loadContractDetails();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const milestones = details?.milestones || [];
  const completedCount = milestones.filter((m) => m.status === "COMPLETED").length;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section
        className="sh-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "20px" }}>Contract Milestones</h1>
          <div className="tabular-nums" style={{ fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            Completed: <strong>{completedCount}</strong> / <strong>{milestones.length}</strong>
            {details?.contract?.status ? ` · Contract: ${details.contract.status}` : ""}
            {details?.application?.bid ? ` · Bid: ${Number(details.application.bid).toLocaleString()} EGP` : ""}
          </div>
        </div>

        <select
          className="sh-select"
          style={{ width: "280px" }}
          value={selectedContractId}
          onChange={(e) => setSelectedContractId(e.target.value)}
        >
          {contracts.length === 0 && <option value="">No contracts available</option>}
          {contracts.map((c) => (
            <option key={c.c_id} value={c.c_id}>
              {c.post?.title || c.c_id} ({c.status})
            </option>
          ))}
        </select>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="sh-card">Loading milestones...</div>
      ) : milestones.length === 0 ? (
        <div className="sh-card">No milestones found for this contract.</div>
      ) : (
        milestones.map((m) => {
          const allowed = m.permissions?.allowedStatuses || [];
          return (
            <article
              key={m.m_id}
              className="sh-card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div style={{ display: "grid", gap: "4px" }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>{m.title}</strong>
                  <span className="sh-tag sh-tag--bronze">{m.status}</span>
                </div>
                {m.description && (
                  <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>{m.description}</div>
                )}
                <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
                  Amount: <strong>{Number(m.amount).toLocaleString()} EGP</strong>
                  {m.due_date ? ` · Due: ${new Date(m.due_date).toLocaleDateString()}` : ""}
                  {m.payment
                    ? ` · Payment: ${m.payment.status} (Total due: ${Number(m.payment.total_amount).toLocaleString()} EGP)`
                    : ""}
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                {allowed.map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    className={`sh-btn ${nextStatus === "COMPLETED" || nextStatus === "SUBMITTED" ? "sh-btn--bronze" : ""}`}
                    disabled={busyId === m.m_id}
                    onClick={() => handleTransition(m.m_id, nextStatus)}
                  >
                    Mark {nextStatus}
                  </button>
                ))}

                {m.permissions?.canUploadPayment && m.payment?.p_id && (
                  <label className="sh-btn sh-btn--bronze" style={{ cursor: "pointer" }}>
                    Upload Proof
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      disabled={busyId === m.payment.p_id}
                      onChange={(e) => handleProofUpload(m.payment.p_id, e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}
