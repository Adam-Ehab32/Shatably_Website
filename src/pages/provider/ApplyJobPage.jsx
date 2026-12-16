import { useState } from "react";
import { useLocation } from "react-router-dom";

export default function ApplyJobPage() {
  const { state } = useLocation();
  const [tier, setTier] = useState("Individual Worker");
  const [laborCost, setLaborCost] = useState("");
  const [materialsCost, setMaterialsCost] = useState("");
  const [durationDays, setDurationDays] = useState("15");
  const [scope, setScope] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const totalBudget = (Number(laborCost) || 0) + (Number(materialsCost) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!scope.trim() || totalBudget <= 0) return;
    setSubmitted(true);
  };

  return (
    <section className="sh-card" style={{ maxWidth: "680px", display: "grid", gap: "16px" }}>
      <div>
        <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>
          Submit Proposal {state?.job?.title ? `— ${state.job.title}` : ""}
        </h1>
        <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
          Provide pricing breakdown, timeline, and scope details tailored to your provider tier.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
        <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
          Provider Tier
          <select className="sh-select" value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="Individual Worker">Individual Worker</option>
            <option value="Team & Team Leader">Team &amp; Team Leader</option>
            <option value="Construction & Finishing Organization">Construction &amp; Finishing Organization</option>
          </select>
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
          <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
            Labor Breakdown (EGP)
            <input type="number" min="0" className="sh-input tabular-nums" value={laborCost} onChange={(e) => setLaborCost(e.target.value)} required />
          </label>
          <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
            Materials Breakdown (EGP)
            <input type="number" min="0" className="sh-input tabular-nums" value={materialsCost} onChange={(e) => setMaterialsCost(e.target.value)} required />
          </label>
          <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
            Estimated Duration (Days)
            <input type="number" min="1" className="sh-input tabular-nums" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} required />
          </label>
        </div>

        <div className="tabular-nums" style={{ fontSize: "14px", fontWeight: 600 }}>
          Total Proposed Budget: {totalBudget.toLocaleString()} EGP
        </div>

        <label style={{ display: "grid", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
          Scope &amp; Execution Plan
          <textarea rows={4} className="sh-textarea" value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Describe deliverables, milestone sequence, and crew plan..." required />
        </label>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button type="submit" className="sh-btn sh-btn--bronze">Send Proposal</button>
          {submitted && <span className="sh-tag sh-tag--bronze">Proposal Submitted</span>}
        </div>
      </form>
    </section>
  );
}
