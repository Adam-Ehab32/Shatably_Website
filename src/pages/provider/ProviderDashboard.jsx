import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "../styles/Dashboard.css";

export default function ProviderDashboard() {
  const { user } = useAuth();
  const providerName = user?.fname
    ? `${user.fname} ${user.lname || ""}`.trim()
    : user?.company_name || "Provider";

  const isCompany = user?.role === "CONTRACTING_COMPANY";

  const stats = [
    { label: "Active Proposals", value: "8", subtext: "3 pending client response", color: "cyan" },
    { label: "Active Contracts", value: "3", subtext: "2 milestones in progress", color: "emerald" },
    { label: "Monthly Revenue", value: "48,000 EGP", subtext: "+15% from last month", color: "blue" },
    { label: "Verification Status", value: user?.doc_status || "VERIFIED", subtext: "Identity & license verified", color: "slate" },
  ];

  const assignedJobs = [
    { id: "c101", title: "Maadi Villa Electrical & Lighting", client: "Hassan M.", milestone: "Phase 1 Wiring", status: "IN_PROGRESS" },
    { id: "c102", title: "Zahraa Apartment Wall Painting", client: "Sara A.", milestone: "Primer Coat", status: "PENDING_APPROVAL" },
  ];

  return (
    <div className="Dashboard">
      {/* Hero Banner */}
      <header className="Dashboard__hero ProviderHero">
        <div className="Dashboard__heroText">
          <p className="Dashboard__eyebrow">
            {isCompany ? "Company Dashboard" : "Craftsman Workspace"}
          </p>
          <h1 className="Dashboard__title">Welcome back, {providerName}!</h1>
          <p className="Dashboard__subtitle">
            Find new client jobs, submit competitive bids, manage team members, and request milestone payouts.
          </p>
        </div>
        <div className="Dashboard__heroActions">
          <Link to="/provider/jobs" className="Btn Btn--primary">Find Jobs Feed</Link>
          <Link to="/provider/invitations" className="Btn Btn--secondary">Job Invitations</Link>
        </div>
      </header>

      {/* Metrics Grid */}
      <section className="Dashboard__statsGrid">
        {stats.map((stat, idx) => (
          <div key={idx} className={`StatCard StatCard--${stat.color}`}>
            <span className="StatCard__label">{stat.label}</span>
            <span className="StatCard__value">{stat.value}</span>
            <span className="StatCard__subtext">{stat.subtext}</span>
          </div>
        ))}
      </section>

      {/* Main Content Layout */}
      <div className="Dashboard__layout">
        <div className="Dashboard__mainColumn">
          {/* Ongoing Contracts */}
          <section className="DashCard">
            <div className="DashCard__head">
              <div>
                <h2 className="DashCard__title">Active Contracts</h2>
                <p className="DashCard__subtitle">Contracts currently underway</p>
              </div>
              <Link to="/contracts" className="DashCard__link">Manage All &rarr;</Link>
            </div>

            <div className="DashTableContainer">
              <table className="DashTable">
                <thead>
                  <tr>
                    <th>Project Name</th>
                    <th>Client</th>
                    <th>Current Milestone</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedJobs.map((job) => (
                    <tr key={job.id}>
                      <td><strong className="DashTable__title">{job.title}</strong></td>
                      <td>{job.client}</td>
                      <td><span className="Badge Badge--neutral">{job.milestone}</span></td>
                      <td>
                        <span className={`Badge Badge--${job.status === "IN_PROGRESS" ? "info" : "warning"}`}>
                          {job.status === "IN_PROGRESS" ? "In Progress" : "Approval Needed"}
                        </span>
                      </td>
                      <td>
                        <Link to={`/contracts`} className="Btn Btn--xs Btn--secondary">Workroom</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick Tools */}
          <section className="DashCard">
            <h2 className="DashCard__title">Provider Suite</h2>
            <div className="QuickLinksGrid">
              <Link to="/provider/jobs" className="QuickLink">
                <span className="QuickLink__icon">🔍</span>
                <div>
                  <strong>Job Feed</strong>
                  <p>Browse active finishing projects in Cairo</p>
                </div>
              </Link>
              {isCompany && (
                <Link to="/provider/team" className="QuickLink">
                  <span className="QuickLink__icon">👥</span>
                  <div>
                    <strong>Team Management</strong>
                    <p>Assign technicians and site supervisors</p>
                  </div>
                </Link>
              )}
              <Link to="/provider/portfolio-verification" className="QuickLink">
                <span className="QuickLink__icon">🛡️</span>
                <div>
                  <strong>Portfolio Verification</strong>
                  <p>Upload completed work for verified badge status</p>
                </div>
              </Link>
            </div>
          </section>
        </div>

        {/* Right / Sidebar Section */}
        <aside className="Dashboard__sideColumn">
          <div className="DashCard">
            <h3 className="DashCard__title">Upcoming Schedule</h3>
            <ul className="ActivityList">
              <li className="ActivityItem">
                <span className="ActivityItem__dot ActivityItem__dot--info" />
                <div>
                  <p className="ActivityItem__text">Site Inspection scheduled in <strong>Maadi</strong>.</p>
                  <span className="ActivityItem__time">Today at 4:00 PM</span>
                </div>
              </li>
              <li className="ActivityItem">
                <span className="ActivityItem__dot ActivityItem__dot--success" />
                <div>
                  <p className="ActivityItem__text">Milestone Payment #1 released for <strong>Wall Painting</strong>.</p>
                  <span className="ActivityItem__time">Yesterday</span>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}