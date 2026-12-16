import { useState } from "react";

export default function PortfolioVerificationPage() {
  const [works, setWorks] = useState([
    { id: "pw-1", title: "Maadi 3BR Full Finishing", propertyType: "Apartment", completedDate: "2026-10", value: 155000 },
    { id: "pw-2", title: "New Cairo Villa Kitchen & Bath", propertyType: "Villa", completedDate: "2026-11", value: 210000 },
  ]);
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");

  const addPastWork = (e) => {
    e.preventDefault();
    if (!title.trim() || !value) return;
    setWorks((prev) => [
      {
        id: `pw-${Date.now()}`,
        title: title.trim(),
        propertyType: "Apartment",
        completedDate: "2026-12",
        value: Number(value),
      },
      ...prev,
    ]);
    setTitle("");
    setValue("");
  };

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section className="sh-card">
        <h1 style={{ margin: "0 0 6px", fontSize: "22px" }}>Portfolio &amp; Past Works Log</h1>
        <p style={{ margin: "0 0 14px", fontSize: "14px", color: "var(--ink-secondary)" }}>
          Completed jobs append smoothly to your verified work history.
        </p>

        <form onSubmit={addPastWork} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input className="sh-input" style={{ maxWidth: "280px" }} placeholder="Completed project title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className="sh-input tabular-nums" style={{ maxWidth: "170px" }} type="number" min="100" placeholder="Value (EGP)" value={value} onChange={(e) => setValue(e.target.value)} />
          <button type="submit" className="sh-btn sh-btn--bronze">Append Completed Work</button>
        </form>
      </section>

      {works.map((w) => (
        <article key={w.id} className="sh-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <strong>{w.title}</strong>
            <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
              {w.propertyType} · Completed: {w.completedDate} · Value: <strong>{w.value.toLocaleString()} EGP</strong>
            </div>
          </div>
          <span className="sh-tag sh-tag--bronze">Completed</span>
        </article>
      ))}
    </div>
  );
}
