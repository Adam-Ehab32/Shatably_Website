import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "../styles/Dashboard.css";

export default function ClientDashboard() {
  const { user } = useAuth();
  const userName = user?.fname ? `${user.fname} ${user.lname || ""}`.trim() : "Client";

  // Mock active stats & recent activity for demonstration
  const stats = [
    { label: "Active Jobs", value: "3", subtext: "2 receiving offers", color: "cyan" },
    { label: "Ongoing Contracts", value: "2", subtext: "1 pending milestone", color: "emerald" },
    { label: "Unread Messages", value: "5", subtext: "From 2 providers", color: "blue" },
    { label: "Total Spent", value: "24,500 EGP", subtext: "Across 4 completed projects", color: "slate" },
  ];

  const recentJobs = [
    { id: "j1", title: "Full Apartment Plumbing Installation", trade: "Plumbing", bids: 6, status: "OPEN", date: "Yesterday" },
    { id: "j2", title: "Living Room Gypsum Board & Lighting", trade: "Gypsum Board", bids: 4, status: "IN_PROGRESS", date: "3 days ago" },
  ];

  return (
    <div className="Dashboard">
      {/* Hero Banner */}
      <header className="Dashboard__hero">
        <div className="Dashboard__heroText">
          <p className="Dashboard__eyebrow">Client Workspace</p>
          <h1 className="Dashboard__title">Welcome back, {userName}!</h1>
          <p className="Dashboard__subtitle">
            Manage your finishing projects, review incoming provider offers, and track active contracts.
          </p>
        </div>
        <div className="Dashboard__heroActions">
          <Link to="/jobs" className="Btn Btn--primary">+ Post New Job</Link>
          <Link to="/providers" className="Btn Btn--secondary">Browse Providers</Link>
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
        {/* Left / Main Section */}
        <div className="Dashboard__mainColumn">
          {/* Active Job Postings */}
          <section className="DashCard">
            <div className="DashCard__head">
              <div>
                <h2 className="DashCard__title">Your Job Postings</h2>
                <p className="DashCard__subtitle">Jobs you have published on Shatably</p>
              </div>
              <Link to="/jobs" className="DashCard__link">View All &rarr;</Link>
            </div>

            <div className="DashTableContainer">
              <table className="DashTable">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Trade</th>
                    <th>Offers</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <strong className="DashTable__title">{job.title}</strong>
                        <span className="DashTable__sub">{job.date}</span>
                      </td>
                      <td><span className="Badge Badge--neutral">{job.trade}</span></td>
                      <td><strong>{job.bids} offers</strong></td>
                      <td>
                        <span className={`Badge Badge--${job.status === "OPEN" ? "success" : "info"}`}>
                          {job.status === "OPEN" ? "Accepting Offers" : "In Progress"}
                        </span>
                      </td>
                      <td>
                        <Link to={`/jobs`} className="Btn Btn--xs Btn--secondary">Details</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick Actions Bar */}
          <section className="DashCard">
            <h2 className="DashCard__title">Quick Management</h2>
            <div className="QuickLinksGrid">
              <Link to="/contracts" className="QuickLink">
                <span className="QuickLink__icon">📄</span>
                <div>
                  <strong>Contracts &amp; Payments</strong>
                  <p>View active milestones and payment releases</p>
                </div>
              </Link>
              <Link to="/messages" className="QuickLink">
                <span className="QuickLink__icon">💬</span>
                <div>
                  <strong>Chat Messages</strong>
                  <p>Communicate with hired craftsmen and companies</p>
                </div>
              </Link>
              <Link to="/settings" className="QuickLink">
                <span className="QuickLink__icon">⚙️</span>
                <div>
                  <strong>Account Settings</strong>
                  <p>Update contact information and preferences</p>
                </div>
              </Link>
            </div>
          </section>
        </div>

        {/* Right / Sidebar Section */}
        <aside className="Dashboard__sideColumn">
          <div className="DashCard">
            <h3 className="DashCard__title">Next Steps</h3>
            <ul className="ActivityList">
              <li className="ActivityItem">
                <span className="ActivityItem__dot ActivityItem__dot--alert" />
                <div>
                  <p className="ActivityItem__text">Review 3 new offers for <strong>Plumbing Installation</strong>.</p>
                  <span className="ActivityItem__time">2 hours ago</span>
                </div>
              </li>
              <li className="ActivityItem">
                <span className="ActivityItem__dot ActivityItem__dot--info" />
                <div>
                  <p className="ActivityItem__text">Milestone #2 approved for <strong>Living Room Gypsum</strong>.</p>
                  <span className="ActivityItem__time">1 day ago</span>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}