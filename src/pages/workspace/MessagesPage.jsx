import { useState } from "react";

export default function MessagesPage() {
  const [messages, setMessages] = useState([
    { id: 1, sender: "Client (Accepted Offer)", text: "Offer accepted — site keys are ready with security.", time: "10:15 AM" },
    { id: 2, sender: "Provider", text: "Understood. Team will arrive on-site tomorrow at 9:00 AM.", time: "10:18 AM" },
  ]);
  const [draft, setDraft] = useState("");

  const sendMessage = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "You", text: draft.trim(), time: "Just now" },
    ]);
    setDraft("");
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid var(--border-stone)",
          paddingBottom: "12px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "18px" }}>Job Room #101 — Full Finishing</h1>
          <span style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
            Direct chat unlocked upon offer acceptance
          </span>
        </div>
        <span className="sh-tag sh-tag--bronze">Offer Accepted</span>
      </div>

      <div style={{ display: "grid", gap: "10px", maxHeight: "340px", overflowY: "auto" }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              border: "1px solid var(--border-stone)",
              background: m.sender === "You" ? "var(--accent-bronze-soft)" : "var(--bg-canvas)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "var(--ink-muted)",
                marginBottom: "4px",
              }}
            >
              <strong>{m.sender}</strong>
              <span className="tabular-nums">{m.time}</span>
            </div>
            <div style={{ fontSize: "14px" }}>{m.text}</div>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} style={{ display: "flex", gap: "8px" }}>
        <input
          className="sh-input"
          placeholder="Write a message about milestones or site access..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="sh-btn sh-btn--bronze">
          Send
        </button>
      </form>
    </section>
  );
}
