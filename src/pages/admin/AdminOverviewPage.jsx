import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { adminService } from "../../services/adminService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

const REPORT_TYPES = ["users", "posts", "contracts", "payments"];
const ADMIN_ROLES = ["MODERATOR", "SUPER_ADMIN"];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const isSuperAdmin =
    (user?.role === "admin" || user?.role === "ADMIN") &&
    user?.admin_role === "SUPER_ADMIN";

  const [period, setPeriod] = useState({ from: "", to: "" });
  const [stats, setStats] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [reportType, setReportType] = useState("payments");
  const [reportPreview, setReportPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);

  const [newAdmin, setNewAdmin] = useState({
    fname: "",
    lname: "",
    email: "",
    phone_num: "",
    city: "Cairo",
    password: "",
    role: "MODERATOR",
  });

  const loadDashboard = useCallback(async () => {
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }
    setErrorAlert(null);
    try {
      setLoading(true);
      const [statsRes, adminsRes] = await Promise.all([
        adminService.getStats({
          from: period.from || undefined,
          to: period.to || undefined,
        }),
        adminService.listAdmins(),
      ]);
      setStats(statsRes?.data || null);
      setAdmins(adminsRes?.data?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, period.from, period.to]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    try {
      setBusy(true);
      await adminService.createAdmin({
        ...newAdmin,
        fname: newAdmin.fname.trim(),
        lname: newAdmin.lname.trim(),
        email: newAdmin.email.trim(),
        phone_num: newAdmin.phone_num.trim(),
        city: newAdmin.city.trim(),
      });
      setNewAdmin({
        fname: "",
        lname: "",
        email: "",
        phone_num: "",
        city: "Cairo",
        password: "",
        role: "MODERATOR",
      });
      await loadDashboard();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (adminId, nextRole) => {
    setErrorAlert(null);
    try {
      setBusy(true);
      await adminService.changeAdminRole(adminId, nextRole);
      await loadDashboard();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusy(false);
    }
  };

  const handlePreviewJsonReport = async () => {
    setErrorAlert(null);
    try {
      setBusy(true);
      const res = await adminService.getReport(reportType, {
        from: period.from || undefined,
        to: period.to || undefined,
        format: "json",
      });
      setReportPreview(res?.data || { columns: [], rows: [] });
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusy(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <section className="sh-card">
        <h1 style={{ margin: "0 0 6px", fontSize: "20px" }}>Admin Stats &amp; Accounts</h1>
        <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
          Platform stats, financial reports, and admin account management require an active SUPER_ADMIN account.
        </p>
      </section>
    );
  }

  const finance = stats?.finance;

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>Platform Stats &amp; Finance</h1>
            <p style={{ margin: 0, fontSize: "13.5px", color: "var(--ink-secondary)" }}>
              All-time totals when dates are blank; UTC date window when from/to are set.
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="date"
              className="sh-input tabular-nums"
              value={period.from}
              onChange={(e) => setPeriod((p) => ({ ...p, from: e.target.value }))}
            />
            <input
              type="date"
              className="sh-input tabular-nums"
              value={period.to}
              onChange={(e) => setPeriod((p) => ({ ...p, to: e.target.value }))}
            />
          </div>
        </div>

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

        {loading ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading stats...</div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "12px",
            }}
          >
            <div className="sh-card" style={{ background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "12.5px", color: "var(--ink-secondary)" }}>Total Collected</div>
              <div className="tabular-nums" style={{ fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
                {finance?.totalCollected ?? "0.00"} EGP
              </div>
            </div>

            <div className="sh-card" style={{ background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "12.5px", color: "var(--ink-secondary)" }}>Platform Revenue</div>
              <div className="tabular-nums" style={{ fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
                {finance?.totalRevenue ?? "0.00"} EGP
              </div>
            </div>

            <div className="sh-card" style={{ background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "12.5px", color: "var(--ink-secondary)" }}>Outstanding Revenue</div>
              <div className="tabular-nums" style={{ fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
                {finance?.outstandingRevenue ?? "0.00"} EGP
              </div>
            </div>

            <div className="sh-card" style={{ background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "12.5px", color: "var(--ink-secondary)" }}>Pending Provider Docs</div>
              <div className="tabular-nums" style={{ fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>
                {stats?.docs?.pending ?? 0}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Export Reports (JSON / CSV)</h2>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <select
            className="sh-select"
            style={{ width: "180px" }}
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="sh-btn sh-btn--bronze"
            disabled={busy}
            onClick={handlePreviewJsonReport}
          >
            Preview JSON
          </button>

          <a
            href={adminService.getReportDownloadUrl(reportType, {
              from: period.from || undefined,
              to: period.to || undefined,
              format: "csv",
            })}
            className="sh-btn"
          >
            Download CSV
          </a>
        </div>

        {reportPreview && (
          <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
            Columns: {(reportPreview.columns || []).join(", ")} · Rows: {(reportPreview.rows || []).length}
          </div>
        )}
      </section>

      <section className="sh-card" style={{ display: "grid", gap: "14px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Admin Accounts</h2>

        <form
          onSubmit={handleCreateAdmin}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
          }}
        >
          <input
            className="sh-input"
            placeholder="First name"
            value={newAdmin.fname}
            onChange={(e) => setNewAdmin((p) => ({ ...p, fname: e.target.value }))}
            required
          />
          <input
            className="sh-input"
            placeholder="Last name"
            value={newAdmin.lname}
            onChange={(e) => setNewAdmin((p) => ({ ...p, lname: e.target.value }))}
            required
          />
          <input
            type="email"
            className="sh-input"
            placeholder="Email"
            value={newAdmin.email}
            onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <input
            className="sh-input tabular-nums"
            placeholder="Phone (01012345678)"
            value={newAdmin.phone_num}
            onChange={(e) => setNewAdmin((p) => ({ ...p, phone_num: e.target.value }))}
            required
          />
          <input
            className="sh-input"
            placeholder="City"
            value={newAdmin.city}
            onChange={(e) => setNewAdmin((p) => ({ ...p, city: e.target.value }))}
            required
          />
          <input
            type="password"
            className="sh-input"
            minLength={8}
            placeholder="Password (min 8)"
            value={newAdmin.password}
            onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
            required
          />
          <select
            className="sh-select"
            value={newAdmin.role}
            onChange={(e) => setNewAdmin((p) => ({ ...p, role: e.target.value }))}
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button type="submit" className="sh-btn sh-btn--bronze" disabled={busy}>
            Add Admin
          </button>
        </form>

        <div style={{ display: "grid", gap: "8px" }}>
          {admins.map((adm) => (
            <div
              key={adm.u_id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                padding: "12px",
                border: "1px solid var(--border-stone)",
                borderRadius: "10px",
                background: "var(--bg-canvas)",
              }}
            >
              <div>
                <strong>
                  {adm.fname} {adm.lname}
                </strong>{" "}
                <span className="sh-tag">{adm.status}</span>
                <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
                  {adm.email} · {adm.phone_num}
                </div>
              </div>

              <select
                className="sh-select"
                style={{ width: "180px" }}
                value={adm.role}
                disabled={busy}
                onChange={(e) => handleRoleChange(adm.u_id, e.target.value)}
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
