import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { contractService } from "../../services/contractService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

export default function ContractsPage() {
  const [contracts, setContracts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadContracts = useCallback(async () => {
    setErrorAlert(null);
    try {
      setLoading(true);
      const res = await contractService.list({
        status: statusFilter || undefined,
      });
      setContracts(res?.data?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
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
          <h1 style={{ margin: "0 0 4px", fontSize: "20px" }}>Contracts &amp; Progress</h1>
          <p style={{ margin: 0, fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            Contracts are created automatically when a job application is accepted.
          </p>
        </div>

        <select
          className="sh-select"
          style={{ width: "200px" }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="TERMINATED">TERMINATED</option>
        </select>
      </div>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading contracts...</div>
      ) : contracts.length === 0 ? (
        <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No contracts found.</div>
      ) : (
        contracts.map((c) => {
          const partyLabel = c.counterpart
            ? `${c.counterpart.name} (${c.counterpart.role})`
            : c.client && c.provider
              ? `Client: ${c.client.name} · Provider: ${c.provider.name}`
              : "Counterpart";

          return (
            <div
              key={c.c_id}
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
              <div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>{c.post?.title || "Untitled Contract"}</strong>
                  <span className="sh-tag sh-tag--bronze">{c.status}</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)", marginTop: "4px" }}>
                  {partyLabel} · Milestones:{" "}
                  <strong>
                    {c.progress?.completed ?? 0} / {c.progress?.total ?? 0}
                  </strong>
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Link to="/milestones" state={{ contractId: c.c_id }} className="sh-btn sh-btn--bronze">
                  View Milestones
                </Link>
                <Link
                  to="/messages"
                  state={{
                    counterpartId: c.counterpart?.u_id,
                    counterpartRole: c.counterpart?.role,
                  }}
                  className="sh-btn"
                >
                  Open Chat
                </Link>
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
