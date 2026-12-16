import { useState } from "react";

export default function AdminModerationReportsPage() {
  const [reports, setReports] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("shatably_complaints") || "[]");
    return saved.length
      ? saved
      : [
          {
            id: "cmp-default-1",
            submittedBy: "Client Account",
            subject: "Milestone schedule review",
            message: "Requesting review on phase 2 timeline.",
            status: "OPEN",
            createdAt: new Date().toISOString(),
          },
        ];
  });

  const resolveReport = (id) => {
    const next = reports.map((r) => (r.id === id ? { ...r, status: "RESOLVED" } : r));
    setReports(next);
    localStorage.setItem("shatably_complaints", JSON.stringify(next));
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
      <h1 style={{ margin: 0, fontSize: "20px" }}>Admin Complaints &amp; Moderation</h1>
      {reports.map((item) => (
        <div
          key={item.id}
          style={{
            border: "1px solid var(--border-stone)",
            borderRadius: "10px",
            padding: "14px",
            background: "var(--bg-canvas)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "4px" }}>
              <strong>{item.subject}</strong>
              <span className={`sh-tag ${item.status === "RESOLVED" ? "sh-tag--bronze" : ""}`}>
                {item.status}
              </span>
            </div>
            <p style={{ margin: "0 0 4px", fontSize: "14px" }}>{item.message}</p>
            <small style={{ color: "var(--ink-muted)" }}>From: {item.submittedBy}</small>
          </div>
          {item.status !== "RESOLVED" && (
            <button type="button" className="sh-btn sh-btn--bronze" onClick={() => resolveReport(item.id)}>
              Mark Resolved
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
