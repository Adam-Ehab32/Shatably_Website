import { useState } from "react";
import { TRADES } from "../constants/trades.js";

const INITIAL_JOBS = [
  {
    id: "job-101",
    title: "Full Finishing — 3BR Apartment",
    propertyType: "Apartment",
    location: "Zahraa El Maadi, Cairo",
    trade: "finishing",
    budget: 145000,
    totalMilestones: 4,
    completedMilestones: 2,
    remainingDays: 18,
    status: "IN_PROGRESS",
  },
  {
    id: "job-102",
    title: "Electrical & Lighting Layout — Duplex Villa",
    propertyType: "Villa",
    location: "New Cairo",
    trade: "electricity",
    budget: 88000,
    totalMilestones: 3,
    completedMilestones: 0,
    remainingDays: 25,
    status: "OPEN",
  },
];

const PROVIDERS_FOR_INVITE = [
  { id: "p1", name: "Mahmoud Hassan", tier: "Individual Worker", hours: 420, rate: 190, available: true },
  { id: "p2", name: "Al-Rowad Finishing Group", tier: "Construction & Finishing Org", hours: 1850, rate: 340, available: true },
  { id: "p3", name: "Delta Tiles Team", tier: "Team & Leader", hours: 910, rate: 250, available: false },
];

export default function JobsPage() {
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [invitedIds, setInvitedIds] = useState([]);
  const [form, setForm] = useState({
    title: "",
    propertyType: "Apartment",
    location: "",
    trade: TRADES?.[0]?.id || "plumbing",
    budget: "",
  });

  const handleCreateJob = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.budget) return;
    setJobs((prev) => [
      {
        id: `job-${Date.now()}`,
        title: form.title.trim(),
        propertyType: form.propertyType,
        location: form.location.trim() || "Cairo",
        trade: form.trade,
        budget: Number(form.budget),
        totalMilestones: 3,
        completedMilestones: 0,
        remainingDays: 21,
        status: "OPEN",
      },
      ...prev,
    ]);
    setForm({ title: "", propertyType: "Apartment", location: "", trade: form.trade, budget: "" });
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card">
        <h1 style={{ margin: "0 0 6px", fontSize: "22px" }}>Post Finishing or Renovation Job</h1>
        <p style={{ margin: "0 0 16px", color: "var(--ink-secondary)", fontSize: "14px" }}>
          Specify property type, location, trade category, and budget to receive structured offers.
        </p>

        <form
          onSubmit={handleCreateJob}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px" }}
        >
          <input
            className="sh-input"
            placeholder="Project title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
          <select
            className="sh-select"
            value={form.propertyType}
            onChange={(e) => setForm((p) => ({ ...p, propertyType: e.target.value }))}
          >
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
          </select>
          <input
            className="sh-input"
            placeholder="District / Area"
            value={form.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
          />
          <select
            className="sh-select"
            value={form.trade}
            onChange={(e) => setForm((p) => ({ ...p, trade: e.target.value }))}
          >
            {(TRADES || []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.nameEn || t.label || t.id}
              </option>
            ))}
          </select>
          <input
            className="sh-input tabular-nums"
            type="number"
            min="100"
            placeholder="Budget (EGP)"
            value={form.budget}
            onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
          />
          <button type="submit" className="sh-btn sh-btn--bronze">
            Publish Job
          </button>
        </form>
      </section>

      <section style={{ display: "grid", gap: "12px" }}>
        {jobs.map((job) => (
          <article key={job.id} className="sh-card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "4px" }}>
                <strong>{job.title}</strong>
                <span className="sh-tag sh-tag--bronze">{job.propertyType}</span>
                <span className="sh-tag">{job.status}</span>
              </div>
              <div className="tabular-nums" style={{ fontSize: "13.5px", color: "var(--ink-secondary)" }}>
                {job.location} · Budget: <strong>{job.budget.toLocaleString()} EGP</strong> · Milestones:{" "}
                <strong>
                  {job.completedMilestones}/{job.totalMilestones}
                </strong>{" "}
                · Remaining: <strong>{job.remainingDays}d</strong>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="sh-card">
        <h2 style={{ margin: "0 0 12px", fontSize: "18px" }}>Direct Provider Invitations</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
          {PROVIDERS_FOR_INVITE.map((prov) => {
            const invited = invitedIds.includes(prov.id);
            return (
              <div key={prov.id} style={{ border: "1px solid var(--border-stone)", borderRadius: "10px", padding: "14px", background: "var(--bg-canvas)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <strong>{prov.name}</strong>
                  <span className={`sh-tag ${prov.available ? "sh-tag--bronze" : ""}`}>
                    {prov.available ? "Available" : "Busy"}
                  </span>
                </div>
                <div style={{ fontSize: "12.5px", color: "var(--ink-secondary)", marginBottom: "8px" }}>{prov.tier}</div>
                <div className="tabular-nums" style={{ fontSize: "13px", marginBottom: "10px" }}>
                  Hours: <strong>{prov.hours}h</strong> · Rate: <strong>{prov.rate} EGP/hr</strong>
                </div>
                <button
                  type="button"
                  className="sh-btn sh-btn--bronze"
                  disabled={!prov.available || invited}
                  onClick={() => setInvitedIds((prev) => [...prev, prov.id])}
                >
                  {invited ? "Invited" : "Invite to Job"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
