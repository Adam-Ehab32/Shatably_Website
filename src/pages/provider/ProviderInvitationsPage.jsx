import { useState } from "react";
import { Link } from "react-router-dom";

export default function ProviderInvitationsPage() {
  const [invites, setInvites] = useState([
    { id: "inv-1", project: "Apartment Interior Finishing", client: "Karim Mansour", budget: 120000, status: "PENDING" },
    { id: "inv-2", project: "Villa Plumbing Upgrade", client: "Nadia Samir", budget: 64000, status: "ACCEPTED" },
  ]);

  const updateInvite = (id, status) => {
    setInvites((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
      <h1 style={{ margin: 0, fontSize: "20px" }}>Direct Client Invitations</h1>
      {invites.map((inv) => (
        <div
          key={inv.id}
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
            <strong>{inv.project}</strong>
            <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
              Client: {inv.client} · Budget: {inv.budget.toLocaleString()} EGP · Status: <strong>{inv.status}</strong>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {inv.status === "PENDING" && (
              <>
                <button type="button" className="sh-btn sh-btn--bronze" onClick={() => updateInvite(inv.id, "ACCEPTED")}>
                  Accept
                </button>
                <button type="button" className="sh-btn" onClick={() => updateInvite(inv.id, "DECLINED")}>
                  Decline
                </button>
              </>
            )}
            {inv.status === "ACCEPTED" && (
              <Link to="/messages" className="sh-btn sh-btn--bronze">
                Open Job Chat
              </Link>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
