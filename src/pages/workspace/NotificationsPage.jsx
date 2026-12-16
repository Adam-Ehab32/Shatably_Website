import { useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState([
    { id: "n-1", text: "Milestone #2 was verified and released to wallet.", read: false },
    { id: "n-2", text: "New proposal received for Electrical & Lighting Layout.", read: true },
  ]);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: "20px" }}>Notifications</h1>
        <button type="button" className="sh-btn" onClick={markAllRead}>Mark All Read</button>
      </div>
      {items.map((n) => (
        <div key={n.id} style={{ padding: "12px", border: "1px solid var(--border-stone)", borderRadius: "10px", background: n.read ? "var(--bg-canvas)" : "var(--bg-surface)" }}>
          {n.text}
        </div>
      ))}
    </section>
  );
}
