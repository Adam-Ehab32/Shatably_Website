import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProviderDashboard() {
  const { user, updateUser } = useAuth();
  const [availability, setAvailability] = useState(user?.availability || "AVAILABLE");
  const [payoutWallet, setPayoutWallet] = useState(user?.payout_wallet || "01098765432");

  const handleStatusChange = (nextStatus) => {
    setAvailability(nextStatus);
    updateUser({ availability: nextStatus });
  };

  const handleSaveWallet = (e) => {
    e.preventDefault();
    updateUser({ payout_wallet: payoutWallet });
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <span className="sh-tag sh-tag--bronze">Provider Workspace</span>
          <h1 style={{ margin: "6px 0 4px", fontSize: "22px" }}>
            {user?.fname || "Provider"} {user?.lname || ""}
          </h1>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
            Email: {user?.email || "provider@shatably.eg"} · Status: <strong>{availability}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`sh-btn ${availability === "AVAILABLE" ? "sh-btn--bronze" : ""}`}
            onClick={() => handleStatusChange("AVAILABLE")}
          >
            Available
          </button>
          <button
            type="button"
            className={`sh-btn ${availability === "BUSY" ? "sh-btn--bronze" : ""}`}
            onClick={() => handleStatusChange("BUSY")}
          >
            Busy
          </button>
          <Link to="/provider/feed" className="sh-btn">Browse Jobs</Link>
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Wallet Balance</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>32,500 EGP</div>
        </div>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Active Milestones</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>3</div>
        </div>
        <div className="sh-card">
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Completed Past Works</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 700, marginTop: "4px" }}>14</div>
        </div>
      </section>

      <section className="sh-card">
        <h2 style={{ margin: "0 0 10px", fontSize: "18px" }}>Payout Wallet Number</h2>
        <form onSubmit={handleSaveWallet} style={{ display: "flex", gap: "10px", flexWrap: "wrap", maxWidth: "440px" }}>
          <input
            className="sh-input tabular-nums"
            value={payoutWallet}
            onChange={(e) => setPayoutWallet(e.target.value)}
            placeholder="01xxxxxxxxx"
          />
          <button type="submit" className="sh-btn sh-btn--bronze">Save Wallet</button>
        </form>
      </section>
    </div>
  );
}
