import { useCallback, useEffect, useState } from "react";
import { paymentService } from "../../services/paymentService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [errorAlert, setErrorAlert] = useState(null);

  const loadPayments = useCallback(async () => {
    setErrorAlert(null);
    try {
      setLoading(true);
      const res = await paymentService.list({
        status: statusFilter || undefined,
      });
      setPayments(res?.data?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleUploadProof = async (paymentId, file) => {
    if (!file) return;
    setErrorAlert(null);
    try {
      setBusyId(paymentId);
      await paymentService.uploadProof(paymentId, file);
      await loadPayments();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const handleAdminStatus = async (paymentId, nextStatus) => {
    let reason;
    if (nextStatus === "REJECTED") {
      reason = window.prompt("Enter rejection reason:");
      if (!reason || !reason.trim()) return;
    }

    setErrorAlert(null);
    try {
      setBusyId(paymentId);
      await paymentService.updateStatus(paymentId, {
        status: nextStatus,
        ...(reason ? { reason: reason.trim() } : {}),
      });
      await loadPayments();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "16px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "20px" }}>Milestone Payments &amp; Proof Verification</h1>
          <p style={{ margin: 0, fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            Payments are created automatically when a milestone moves to COMPLETED.
          </p>
        </div>

        <select
          className="sh-select"
          style={{ width: "220px" }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Payment Statuses</option>
          <option value="UNPAID">UNPAID</option>
          <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading payments...</div>
      ) : payments.length === 0 ? (
        <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No payments found.</div>
      ) : (
        payments.map((p) => {
          const allowed = p.permissions?.allowedStatuses || [];
          return (
            <div
              key={p.p_id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                padding: "14px",
                border: "1px solid var(--border-stone)",
                borderRadius: "10px",
                background: "var(--bg-canvas)",
              }}
            >
              <div style={{ display: "grid", gap: "4px" }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>
                    {p.post?.title || "Project"} — {p.milestone?.title || "Milestone"}
                  </strong>
                  <span className="sh-tag sh-tag--bronze">{p.status}</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
                  Milestone: <strong>{Number(p.milestone?.amount || 0).toLocaleString()} EGP</strong> · Fee ({p.fee_percent}%):{" "}
                  <strong>{Number(p.fee_amount || 0).toLocaleString()} EGP</strong> · Total Due:{" "}
                  <strong>{Number(p.total_amount || 0).toLocaleString()} EGP</strong>
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                {p.permissions?.canUploadProof && (
                  <label className="sh-btn sh-btn--bronze" style={{ cursor: "pointer" }}>
                    {busyId === p.p_id ? "Uploading..." : "Upload Proof"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      disabled={busyId === p.p_id}
                      onChange={(e) => handleUploadProof(p.p_id, e.target.files?.[0])}
                    />
                  </label>
                )}

                {p.permissions?.canViewProof && (
                  <a
                    href={paymentService.getProofUrl(p.p_id)}
                    target="_blank"
                    rel="noreferrer"
                    className="sh-btn"
                  >
                    View Proof
                  </a>
                )}

                {allowed.map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    className={`sh-btn ${nextStatus === "COMPLETED" ? "sh-btn--bronze" : ""}`}
                    disabled={busyId === p.p_id}
                    onClick={() => handleAdminStatus(p.p_id, nextStatus)}
                  >
                    {nextStatus === "COMPLETED" ? "Approve" : "Reject"}
                  </button>
                ))}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
