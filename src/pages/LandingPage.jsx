import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div style={{ display: "grid", gap: "24px" }}>
      <section className="sh-card" style={{ padding: "32px", display: "grid", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <img src="/shatably-logo.png" alt="Shatably logo" className="sh-brand__logo" style={{ width: "52px", height: "52px" }} />
          <div>
            <span className="sh-tag sh-tag--bronze">شطبلي · Shatably</span>
            <h1 style={{ margin: "6px 0 0", fontSize: "28px" }}>
              Finishing &amp; Renovation Workflows Built on Clear Milestones
            </h1>
          </div>
        </div>

        <p style={{ margin: 0, color: "var(--ink-secondary)", maxWidth: "72ch", fontSize: "15px" }}>
          Connect clients with verified individual craftsmen, teams, and contracting companies for apartments and villas—complete with structured proposals, milestone tracking, wallet transfers, and direct project rooms.
        </p>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link to="/jobs" className="sh-btn sh-btn--bronze">
            Post or Browse Jobs
          </Link>
          <Link to="/providers" className="sh-btn">
            Explore Providers
          </Link>
          <Link to="/dashboard" className="sh-btn">
            Open Workspace
          </Link>
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
        <div className="sh-card">
          <h2 style={{ margin: "0 0 6px", fontSize: "17px" }}>Structured Milestones</h2>
          <p className="tabular-nums" style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Track total steps, verified completions, remaining days, and transparent budgets.
          </p>
        </div>
        <div className="sh-card">
          <h2 style={{ margin: "0 0 6px", fontSize: "17px" }}>Three Provider Tiers</h2>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Individual workers, team leaders &amp; crews, and full contracting/finishing companies.
          </p>
        </div>
        <div className="sh-card">
          <h2 style={{ margin: "0 0 6px", fontSize: "17px" }}>Direct Job Chat &amp; Wallet</h2>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Unlock job-scoped messaging when an offer is accepted and track balances and payouts.
          </p>
        </div>
      </section>
    </div>
  );
}
