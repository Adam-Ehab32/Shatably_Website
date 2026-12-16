import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { applicationService } from "../../services/applicationService.js";
import { invitationService } from "../../services/invitationsService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import { jobService } from "../../services/jobService.js";

export default function ProposalsPage() {
  const { user } = useAuth();
  const isProvider = user?.role === "provider" || user?.role === "PROVIDER";
  const isClient = user?.role === "client" || user?.role === "CLIENT";

  const [applications, setApplications] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [openPosts, setOpenPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorAlert, setErrorAlert] = useState(null);

  const [applyForm, setApplyForm] = useState({
    postId: "",
    bid: "1500",
    start_date: "",
    duration: "2 weeks",
    message: "",
    milestoneTitle: "Initial milestone",
    milestoneDueDate: "",
  });

  const [inviteForm, setInviteForm] = useState({
    postId: "",
    provider_id: "",
    message: "",
  });

  const loadAll = useCallback(async () => {
    setErrorAlert(null);
    try {
      setLoading(true);
      const [appsRes, invsRes, postsRes] = await Promise.all([
        applicationService.list(),
        invitationService.list(),
        jobService.list({ limit: 50 }),
      ]);

      const appItems = appsRes?.data?.items || [];
      const invItems = invsRes?.data?.items || [];
      const postItems = postsRes?.data?.items || [];

      setApplications(appItems);
      setInvitations(invItems);
      setOpenPosts(postItems);

      if (postItems.length > 0) {
        setApplyForm((prev) => ({
          ...prev,
          postId: prev.postId || postItems[0].post_id,
        }));
        setInviteForm((prev) => ({
          ...prev,
          postId: prev.postId || postItems[0].post_id,
        }));
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    const bidNum = Number(applyForm.bid);
    if (!applyForm.postId || !bidNum || bidNum <= 0) {
      setErrorAlert({ title: "بيانات العرض غير مكتملة", cause: "يرجى اختيار المشروع وإدخال قيمة عرض صحيحة.", solution: "اختر المشروع من القائمة واكتب مبلغاً أكبر من صفر ثم أعد الإرسال." });
      return;
    }

    const startDate = applyForm.start_date || new Date().toISOString().slice(0, 10);
    const dueDate = applyForm.milestoneDueDate || startDate;

    try {
      setSubmitting(true);
      await applicationService.create(applyForm.postId, {
        bid: bidNum,
        start_date: startDate,
        duration: applyForm.duration.trim() || "2 weeks",
        ...(applyForm.message.trim() ? { message: applyForm.message.trim() } : {}),
        milestones: [
          {
            title: applyForm.milestoneTitle.trim() || "Project delivery",
            amount: bidNum,
            due_date: dueDate,
          },
        ],
      });
      setApplyForm((prev) => ({ ...prev, message: "" }));
      await loadAll();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendInvitation = async (e) => {
    e.preventDefault();
    setErrorAlert(null);
    if (!inviteForm.postId || !inviteForm.provider_id.trim()) {
      setErrorAlert({ title: "بيانات الدعوة غير مكتملة", cause: "لم يتم تحديد المشروع أو معرف مقدم الخدمة.", solution: "اختر المشروع وأدخل معرف مقدم الخدمة الصحيح ثم أعد الإرسال." });
      return;
    }

    try {
      setSubmitting(true);
      await invitationService.create(inviteForm.postId, {
        provider_id: inviteForm.provider_id.trim(),
        ...(inviteForm.message.trim() ? { message: inviteForm.message.trim() } : {}),
      });
      setInviteForm((prev) => ({ ...prev, provider_id: "", message: "" }));
      await loadAll();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplicationAction = async (appId, status) => {
    setErrorAlert(null);
    try {
      setBusyId(appId);
      await applicationService.updateStatus(appId, { status });
      await loadAll();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const handleDeclineInvitation = async (invId) => {
    setErrorAlert(null);
    try {
      setBusyId(invId);
      await invitationService.updateStatus(invId, { status: "DECLINED" });
      await loadAll();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const handleCancelInvitation = async (invId) => {
    setErrorAlert(null);
    try {
      setBusyId(invId);
      await invitationService.cancel(invId);
      await loadAll();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {isProvider && (
        <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
          <h1 style={{ margin: 0, fontSize: "20px" }}>Submit Application &amp; Milestones</h1>
          <form
            onSubmit={handleSubmitApplication}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "10px",
            }}
          >
            <select
              className="sh-select"
              value={applyForm.postId}
              onChange={(e) => setApplyForm((p) => ({ ...p, postId: e.target.value }))}
            >
              {openPosts.map((post) => (
                <option key={post.post_id} value={post.post_id}>
                  {post.title}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0.01"
              step="0.01"
              className="sh-input tabular-nums"
              placeholder="Bid (EGP)"
              value={applyForm.bid}
              onChange={(e) => setApplyForm((p) => ({ ...p, bid: e.target.value }))}
              required
            />

            <input
              type="date"
              className="sh-input tabular-nums"
              value={applyForm.start_date}
              onChange={(e) => setApplyForm((p) => ({ ...p, start_date: e.target.value }))}
              required
            />

            <input
              className="sh-input"
              placeholder="Duration (e.g. 3 weeks)"
              value={applyForm.duration}
              onChange={(e) => setApplyForm((p) => ({ ...p, duration: e.target.value }))}
              required
            />

            <input
              className="sh-input"
              placeholder="Milestone title"
              value={applyForm.milestoneTitle}
              onChange={(e) => setApplyForm((p) => ({ ...p, milestoneTitle: e.target.value }))}
              required
            />

            <input
              type="date"
              className="sh-input tabular-nums"
              value={applyForm.milestoneDueDate}
              onChange={(e) => setApplyForm((p) => ({ ...p, milestoneDueDate: e.target.value }))}
              required
            />

            <input
              className="sh-input"
              style={{ gridColumn: "1 / -1" }}
              placeholder="Proposal message (optional)"
              value={applyForm.message}
              onChange={(e) => setApplyForm((p) => ({ ...p, message: e.target.value }))}
            />

            <div style={{ gridColumn: "1 / -1" }}>
              <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </section>
      )}

      {isClient && (
        <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
          <h1 style={{ margin: 0, fontSize: "20px" }}>Invite Verified Provider</h1>
          <form
            onSubmit={handleSendInvitation}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "10px",
            }}
          >
            <select
              className="sh-select"
              value={inviteForm.postId}
              onChange={(e) => setInviteForm((p) => ({ ...p, postId: e.target.value }))}
            >
              {openPosts.map((post) => (
                <option key={post.post_id} value={post.post_id}>
                  {post.title} ({post.status})
                </option>
              ))}
            </select>

            <input
              className="sh-input"
              placeholder="Provider User UUID"
              value={inviteForm.provider_id}
              onChange={(e) => setInviteForm((p) => ({ ...p, provider_id: e.target.value }))}
              required
            />

            <input
              className="sh-input"
              placeholder="Invitation note (optional)"
              value={inviteForm.message}
              onChange={(e) => setInviteForm((p) => ({ ...p, message: e.target.value }))}
            />

            <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
              {submitting ? "Sending..." : "Send Invitation"}
            </button>
          </form>
        </section>
      )}

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Applications</h2>
        {loading ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading applications...</div>
        ) : applications.length === 0 ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No applications found.</div>
        ) : (
          applications.map((app) => {
            const perms = app.permissions || {};
            return (
              <div
                key={app.app_id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  padding: "14px",
                  border: "1px solid var(--border-stone)",
                  borderRadius: "10px",
                  background: "var(--bg-canvas)",
                }}
              >
                <div style={{ display: "grid", gap: "4px" }}>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    <strong>{app.jobPost?.title || "Job Application"}</strong>
                    <span className="sh-tag sh-tag--bronze">{app.status}</span>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
                    Bid: <strong>{Number(app.bid).toLocaleString()} EGP</strong> · Duration: {app.duration}
                    {app.provider ? ` · Provider: ${app.provider.fname} ${app.provider.lname}` : ""}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {perms.canAccept && (
                    <button
                      type="button"
                      className="sh-btn sh-btn--bronze"
                      disabled={busyId === app.app_id}
                      onClick={() => handleApplicationAction(app.app_id, "ACCEPTED")}
                    >
                      Accept &amp; Create Contract
                    </button>
                  )}
                  {perms.canDecline && (
                    <button
                      type="button"
                      className="sh-btn"
                      disabled={busyId === app.app_id}
                      onClick={() => handleApplicationAction(app.app_id, "REJECTED")}
                    >
                      Decline
                    </button>
                  )}
                  {perms.canWithdraw && (
                    <button
                      type="button"
                      className="sh-btn"
                      disabled={busyId === app.app_id}
                      onClick={() => handleApplicationAction(app.app_id, "WITHDRAWN")}
                    >
                      Withdraw
                    </button>
                  )}
                  {app.contract?.c_id && (
                    <Link
                      to="/milestones"
                      state={{ contractId: app.contract.c_id }}
                      className="sh-btn sh-btn--bronze"
                    >
                      Open Contract
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Invitations</h2>
        {invitations.length === 0 ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No invitations found.</div>
        ) : (
          invitations.map((inv) => {
            const perms = inv.permissions || {};
            return (
              <div
                key={inv.inv_id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  padding: "14px",
                  border: "1px solid var(--border-stone)",
                  borderRadius: "10px",
                  background: "var(--bg-canvas)",
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    <strong>{inv.jobPost?.title || "Post Invitation"}</strong>
                    <span className="sh-tag sh-tag--bronze">{inv.status}</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--ink-secondary)", marginTop: "4px" }}>
                    {inv.provider ? `Provider: ${inv.provider.fname} ${inv.provider.lname}` : ""}
                    {inv.message ? ` · "${inv.message}"` : ""}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {perms.canDecline && (
                    <button
                      type="button"
                      className="sh-btn"
                      disabled={busyId === inv.inv_id}
                      onClick={() => handleDeclineInvitation(inv.inv_id)}
                    >
                      Decline
                    </button>
                  )}
                  {perms.canCancel && (
                    <button
                      type="button"
                      className="sh-btn"
                      disabled={busyId === inv.inv_id}
                      onClick={() => handleCancelInvitation(inv.inv_id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
