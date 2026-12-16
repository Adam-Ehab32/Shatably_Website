import { useState } from "react";

const PROVIDERS = [
  { id: "pr-1", name: "Youssef Kamal", tier: "Individual Worker", city: "Maadi, Cairo", hours: 540, rate: 200, available: true },
  { id: "pr-2", name: "Al-Benaa Finishing & Decor", tier: "Construction & Finishing Organization", city: "New Cairo", hours: 2100, rate: 360, available: true },
  { id: "pr-3", name: "Nile MEP & Tiles Crew", tier: "Team & Team Leader", city: "6th of October", hours: 1120, rate: 275, available: false },
];

export default function ProvidersPage() {
  const [tierFilter, setTierFilter] = useState("ALL");
  const [invited, setInvited] = useState([]);

  const filtered = PROVIDERS.filter((p) => tierFilter === "ALL" || p.tier === tierFilter);

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section className="sh-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>Service Providers Directory</h1>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Compare individual workers, teams, and contracting companies by completed hours, rate, and availability.
          </p>
        </div>

        <select className="sh-select" style={{ width: "260px" }} value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
          <option value="ALL">All Provider Tiers</option>
          <option value="Individual Worker">Individual Worker</option>
          <option value="Team & Team Leader">Team &amp; Team Leader</option>
          <option value="Construction & Finishing Organization">Construction &amp; Finishing Organization</option>
        </select>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
        {filtered.map((p) => {
          const isInvited = invited.includes(p.id);
          return (
            <article key={p.id} className="sh-card" style={{ display: "grid", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{p.name}</strong>
                <span className={`sh-tag ${p.available ? "sh-tag--bronze" : ""}`}>
                  {p.available ? "Available" : "Busy"}
                </span>
              </div>
              <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>{p.tier} · {p.city}</div>
              <div className="tabular-nums" style={{ fontSize: "13.5px" }}>
                Completed hours: <strong>{p.hours}h</strong> · Rate: <strong>{p.rate} EGP/hr</strong>
              </div>
              <button
                type="button"
                className="sh-btn sh-btn--bronze"
                disabled={!p.available || isInvited}
                onClick={() => setInvited((prev) => [...prev, p.id])}
              >
                {isInvited ? "Invitation Sent" : "Invite to Project"}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
