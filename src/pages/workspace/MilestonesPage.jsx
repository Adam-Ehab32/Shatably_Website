import { useState } from "react";

const INITIAL_MILESTONES = [
  { id: "m-1", title: "Site Inspection & Demolition", amount: 25000, daysRemaining: 0, verified: true },
  { id: "m-2", title: "Plumbing & Electrical Rough-In", amount: 42000, daysRemaining: 5, verified: true },
  { id: "m-3", title: "Gypsum, Plaster & Floor Tiling", amount: 48000, daysRemaining: 12, verified: false },
];

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState(INITIAL_MILESTONES);

  const toggleVerify = (id) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, verified: !m.verified } : m))
    );
  };

  const completedCount = milestones.filter((m) => m.verified).length;

  return (
    <section className="sh-card" style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px" }}>Project Milestones</h1>
          <p className="tabular-nums" style={{ margin: "4px 0 0", fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            Verified: <strong>{completedCount}/{milestones.length}</strong> milestones
          </p>
        </div>
      </div>

      {milestones.map((m) => (
        <div
          key={m.id}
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
            <strong>{m.title}</strong>
            <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
              Value: {m.amount.toLocaleString()} EGP · Remaining time: {m.daysRemaining} days
            </div>
          </div>
          <button
            type="button"
            className={`sh-btn ${m.verified ? "" : "sh-btn--bronze"}`}
            onClick={() => toggleVerify(m.id)}
          >
            {m.verified ? "Verified" : "Verify Milestone"}
          </button>
        </div>
      ))}
    </section>
  );
}
