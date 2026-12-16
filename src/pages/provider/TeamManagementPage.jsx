import { useState } from "react";

export default function TeamManagementPage() {
  const [members, setMembers] = useState([
    { id: "tm-1", name: "Hossam Adel", role: "Lead Electrician", active: true },
    { id: "tm-2", name: "Mostafa Saber", role: "Plumbing Specialist", active: true },
  ]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Finishing Specialist");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMembers((prev) => [...prev, { id: `tm-${Date.now()}`, name: name.trim(), role, active: true }]);
    setName("");
  };

  return (
    <section className="sh-card" style={{ display: "grid", gap: "16px" }}>
      <h1 style={{ margin: 0, fontSize: "20px" }}>Team &amp; Crew Roster</h1>

      <form onSubmit={handleAdd} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <input className="sh-input" style={{ maxWidth: "240px" }} placeholder="Member full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="sh-input" style={{ maxWidth: "220px" }} value={role} onChange={(e) => setRole(e.target.value)} />
        <button type="submit" className="sh-btn sh-btn--bronze">Add Member</button>
      </form>

      {members.map((m) => (
        <div key={m.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px", border: "1px solid var(--border-stone)", borderRadius: "10px", background: "var(--bg-canvas)" }}>
          <div>
            <strong>{m.name}</strong>
            <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>{m.role}</div>
          </div>
          <span className="sh-tag sh-tag--bronze">Active</span>
        </div>
      ))}
    </section>
  );
}
