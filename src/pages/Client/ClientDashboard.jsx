import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ClientDashboard() {
  const { user } = useAuth();

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <span className="sh-tag sh-tag--bronze">Client Workspace</span>
          <h1 style={{ margin: "6px 0 4px", fontSize: "22px" }}>
            Welcome, {user?.fname || "Client"}
          </h1>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Monitor active apartment &amp; villa projects, verified milestones, and provider offers.
          </p>
        </div>
        <Link to="/jobs" className="sh-btn sh-btn--bronze">
          Post New Job
        </Link>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Active Projects</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>2</div>
        </div>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Completed Milestones</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>2 / 7</div>
        </div>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Remaining Time</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>18d</div>
        </div>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Allocated Budget</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>233,000 EGP</div>
        </div>
      </section>

      <section className="sh-card" style={{ display: "grid", gap: "10px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Quick Actions</h2>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/milestones" className="sh-btn">Verify Milestones</Link>
          <Link to="/providers" className="sh-btn">Invite Providers</Link>
          <Link to="/messages" className="sh-btn">Open Job Chat</Link>
          <Link to="/contracts" className="sh-btn">Past Works &amp; Contracts</Link>
        </div>
      </section>
    </div>
  );
}
