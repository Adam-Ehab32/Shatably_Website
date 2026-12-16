import { Link } from "react-router-dom";

const FEED_JOBS = [
  { id: "f-1", title: "Full Apartment Finishing (145m²)", propertyType: "Apartment", location: "Zahraa El Maadi", budget: 165000, milestones: 4 },
  { id: "f-2", title: "Villa Facade, Plaster & Painting", propertyType: "Villa", location: "Sheikh Zayed", budget: 290000, milestones: 5 },
];

export default function JobFeedPage() {
  return (
    <div style={{ display: "grid", gap: "14px" }}>
      <section className="sh-card">
        <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>Available Finishing &amp; Renovation Jobs</h1>
        <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
          Review open client projects and submit a structured proposal.
        </p>
      </section>

      {FEED_JOBS.map((job) => (
        <article key={job.id} className="sh-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "4px" }}>
              <strong>{job.title}</strong>
              <span className="sh-tag sh-tag--bronze">{job.propertyType}</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: "13.5px", color: "var(--ink-secondary)" }}>
              {job.location} · Budget: <strong>{job.budget.toLocaleString()} EGP</strong> · Milestones: <strong>{job.milestones}</strong>
            </div>
          </div>
          <Link to="/provider/apply" state={{ job }} className="sh-btn sh-btn--bronze">
            Submit Proposal
          </Link>
        </article>
      ))}
    </div>
  );
}
