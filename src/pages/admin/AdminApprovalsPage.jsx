import { useState } from "react";

export default function AdminApprovalsPage() {
  const [providers, setProviders] = useState([
    { id: "ap-1", name: "Al-Rowad Finishing Group", tier: "Construction & Finishing Organization", status: "PENDING" },
    { id: "ap-2", name: "Youssef Kamal", tier: "Individual Worker", status: "VERIFIED" },
  ]);

  const setStatus = (id, status) => {
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
      <h1 style={{ margin: 0, fontSize: "20px" }}>Admin Provider &amp; Account Approvals</h1>
      {providers.map((p) => (
        <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "14px", border: "1px solid var(--border-stone)", borderRadius: "10px", background: "var(--bg-canvas)" }}>
          <div>
            <strong>{p.name}</strong>
            <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>{p.tier} · Status: <strong>{p.status}</strong></div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="sh-btn sh-btn--bronze" onClick={() => setStatus(p.id, "VERIFIED")}>
              Approve
            </button>
            <button type="button" className="sh-btn" onClick={() => setStatus(p.id, "REJECTED")}>
              Reject
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
