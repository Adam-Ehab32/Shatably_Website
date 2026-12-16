import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { notificationService } from "../../services/notificationService.js";
import { reviewService } from "../../services/reviewService.js";
import { contractService } from "../../services/contractService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

export default function ActivityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isClient = user?.role === "client" || user?.role === "CLIENT";
  const isAdmin = user?.role === "admin" || user?.role === "ADMIN";

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifFilter, setNotifFilter] = useState("");
  const [reviews, setReviews] = useState([]);
  const [completedContracts, setCompletedContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);

  const [reviewForm, setReviewForm] = useState({
    contractId: "",
    rating: "5",
    comment: "",
  });

  const loadActivity = useCallback(async () => {
    setErrorAlert(null);
    try {
      setLoading(true);
      const [notifsRes, unreadRes, reviewsRes, contractsRes] = await Promise.all([
        notificationService.list({ status: notifFilter || undefined, limit: 20 }),
        notificationService.getUnreadCount(),
        reviewService.list({ limit: 20 }),
        contractService.list({ status: "COMPLETED", limit: 50 }),
      ]);

      setNotifications(notifsRes?.data?.items || []);
      setUnreadCount(Number(unreadRes?.data?.count ?? 0));
      setReviews(reviewsRes?.data?.items || []);

      const doneContracts = contractsRes?.data?.items || [];
      setCompletedContracts(doneContracts);
      if (doneContracts.length > 0) {
        setReviewForm((prev) => ({
          ...prev,
          contractId: prev.contractId || doneContracts[0].c_id,
        }));
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [notifFilter]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleMarkRead = async (notificationId, link) => {
    setErrorAlert(null);
    try {
      setBusyId(notificationId);
      await notificationService.markRead(notificationId);
      await loadActivity();
      if (link && link.startsWith("/")) {
        navigate(link);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.contractId) return;
    setErrorAlert(null);
    try {
      setSubmitting(true);
      await reviewService.create(reviewForm.contractId, {
        rating: Number(reviewForm.rating),
        ...(reviewForm.comment.trim() ? { comment: reviewForm.comment.trim() } : {}),
      });
      setReviewForm((prev) => ({ ...prev, comment: "" }));
      await loadActivity();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewStatusToggle = async (reviewId, nextStatus) => {
    setErrorAlert(null);
    try {
      setBusyId(reviewId);
      await reviewService.updateStatus(reviewId, { status: nextStatus });
      await loadActivity();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setBusyId("");
    }
  };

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
            <h1 style={{ margin: "0 0 4px", fontSize: "20px" }}>Notifications</h1>
            <div className="tabular-nums" style={{ fontSize: "13.5px", color: "var(--ink-secondary)" }}>
              Unread notifications: <strong>{unreadCount}</strong>
            </div>
          </div>

          <select
            className="sh-select"
            style={{ width: "180px" }}
            value={notifFilter}
            onChange={(e) => setNotifFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="UNREAD">UNREAD</option>
            <option value="READ">READ</option>
          </select>
        </div>

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

        {loading ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No notifications found.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.notification_id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                padding: "12px 14px",
                border: "1px solid var(--border-stone)",
                borderRadius: "10px",
                background: n.status === "UNREAD" ? "var(--accent-bronze-tint)" : "var(--bg-canvas)",
              }}
            >
              <div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>{n.message}</strong>
                  <span className="sh-tag">{n.type}</span>
                  <span className="sh-tag sh-tag--bronze">{n.status}</span>
                </div>
                {n.created_at && (
                  <div className="tabular-nums" style={{ fontSize: "12px", color: "var(--ink-secondary)", marginTop: "4px" }}>
                    {new Date(n.created_at).toLocaleString()}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                {n.status === "UNREAD" && (
                  <button
                    type="button"
                    className="sh-btn sh-btn--bronze"
                    disabled={busyId === n.notification_id}
                    onClick={() => handleMarkRead(n.notification_id, null)}
                  >
                    Mark Read
                  </button>
                )}
                {n.link && n.link.startsWith("/") && (
                  <button
                    type="button"
                    className="sh-btn"
                    disabled={busyId === n.notification_id}
                    onClick={() => handleMarkRead(n.notification_id, n.link)}
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      {isClient && completedContracts.length > 0 && (
        <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
          <h2 style={{ margin: 0, fontSize: "18px" }}>Review a Completed Contract</h2>
          <form
            onSubmit={handleCreateReview}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "10px",
            }}
          >
            <select
              className="sh-select"
              value={reviewForm.contractId}
              onChange={(e) => setReviewForm((p) => ({ ...p, contractId: e.target.value }))}
            >
              {completedContracts.map((c) => (
                <option key={c.c_id} value={c.c_id}>
                  {c.post?.title || c.c_id}
                </option>
              ))}
            </select>

            <select
              className="sh-select tabular-nums"
              value={reviewForm.rating}
              onChange={(e) => setReviewForm((p) => ({ ...p, rating: e.target.value }))}
            >
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            <input
              className="sh-input"
              maxLength={2000}
              placeholder="Optional review comment..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
            />

            <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </section>
      )}

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "18px" }}>Reviews</h2>
        {reviews.length === 0 ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No reviews available.</div>
        ) : (
          reviews.map((rev) => {
            const allowed = rev.permissions?.allowedStatuses || [];
            return (
              <div
                key={rev.r_id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  padding: "12px 14px",
                  border: "1px solid var(--border-stone)",
                  borderRadius: "10px",
                  background: "var(--bg-canvas)",
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    <strong>{rev.post?.title || "Completed Contract"}</strong>
                    {rev.rating != null && (
                      <span className="sh-tag sh-tag--bronze tabular-nums">{rev.rating} / 5</span>
                    )}
                    <span className="sh-tag">{rev.status}</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--ink-secondary)", marginTop: "4px" }}>
                    By {rev.author?.name || "Client"}
                    {rev.comment ? ` · "${rev.comment}"` : ""}
                  </div>
                </div>

                {isAdmin && allowed.length > 0 && (
                  <div style={{ display: "flex", gap: "8px" }}>
                    {allowed.map((nextStatus) => (
                      <button
                        key={nextStatus}
                        type="button"
                        className="sh-btn"
                        disabled={busyId === rev.r_id}
                        onClick={() => handleReviewStatusToggle(rev.r_id, nextStatus)}
                      >
                        Set {nextStatus}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
