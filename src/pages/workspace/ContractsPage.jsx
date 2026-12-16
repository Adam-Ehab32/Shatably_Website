import { Link } from "react-router-dom";

const CONTRACTS = [
  { id: "ctr-101", title: "Full Finishing — 3BR Apartment", counterparty: "Al-Rowad Finishing Group", budget: 145000, status: "ACTIVE" },
  { id: "ctr-094", title: "Gypsum & Paint Package", counterparty: "Youssef Kamal", budget: 52000, status: "COMPLETED" },
];

export default function ContractsPage() {
  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
      <h1 style={{ margin: 0, fontSize: "20px" }}>Contracts &amp; Past Works History</h1>
      {CONTRACTS.map((c) => (
        <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "14px", border: "1px solid var(--border-stone)", borderRadius: "10px", background: "var(--bg-canvas)" }}>
          <div>
            <strong>{c.title}</strong>
            <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
              Party: {c.counterparty} · Value: <strong>{c.budget.toLocaleString()} EGP</strong> · Status: <strong>{c.status}</strong>
            </div>
          </div>
          <Link to="/messages" className="sh-btn">Job Chat</Link>
        </div>
      ))}
    </section>
  );
}
