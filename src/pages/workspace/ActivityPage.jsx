import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { notificationService } from "../../services/notificationService.js";
import { reviewService } from "../../services/reviewService.js";
import { NOTIFICATION_STATUSES } from "../../constants/statuses.js";
import { formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ActivityPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [tab, setTab] = useState("notifications");
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadActivity = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const [notiRes, revRes] = await Promise.all([
        notificationService.list({ limit: 40 }),
        reviewService.list({ limit: 30 }).catch(() => ({ data: { items: [] } })),
      ]);
      setNotifications(notiRes?.data?.items || notiRes?.items || []);
      setReviews(revRes?.data?.items || revRes?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleMarkRead = async (notiId) => {
    try {
      await notificationService.markRead(notiId);
      setNotifications((prev) =>
        prev.map((n) =>
          (n.noti_id || n.id) === notiId
            ? { ...n, status: NOTIFICATION_STATUSES.READ }
            : n
        )
      );
    } catch {}
  };

  return (
    <div className="space-y-6">
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {isAr ? "التنبيهات وسجل التقييمات" : "NOTIFICATIONS & REVIEWS"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "مركز الإشعارات والتقييمات" : "Activity & Reputation Log"}
          </h1>
        </div>

        <div className="inline-flex rounded-lg border border-[#E2E0DC] p-0.5 bg-[#F7F6F3]">
          <button
            type="button"
            onClick={() => setTab("notifications")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              tab === "notifications"
                ? "bg-white text-[#374151] shadow-xs"
                : "text-[#6B7280]"
            }`}
          >
            {isAr
              ? `الإشعارات (${notifications.length})`
              : `Notifications (${notifications.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              tab === "reviews"
                ? "bg-white text-[#8C6D53] shadow-xs"
                : "text-[#6B7280]"
            }`}
          >
            {isAr
              ? `التقييمات (${reviews.length})`
              : `Reviews (${reviews.length})`}
          </button>
        </div>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="sh-skeleton h-40 w-full" />
      ) : tab === "notifications" ? (
        notifications.length === 0 ? (
          <div className="sh-card text-center py-10 text-sm text-[#6B7280]">
            {isAr ? "لا توجد إشعارات حالياً." : "No notifications yet."}
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((noti) => {
              const id = noti.noti_id || noti.id;
              const isUnread = noti.status === NOTIFICATION_STATUSES.UNREAD;
              return (
                <div
                  key={id}
                  className={`sh-card !py-3.5 flex flex-wrap items-center justify-between gap-3 ${
                    isUnread ? "border-s-4 border-s-[#8C6D53] bg-[#F5F1ED]/40" : ""
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#374151] m-0">
                      {noti.message}
                    </p>
                    <span className="text-[11px] text-[#6B7280] tabular-nums">
                      {formatDate(noti.created_at, isAr ? "ar-EG" : "en-US")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {noti.link && (
                      <Link
                        to={noti.link}
                        onClick={() => isUnread && handleMarkRead(id)}
                        className="sh-btn !min-h-8 !px-3 !text-xs"
                      >
                        {isAr ? "عرض" : "Open"}
                      </Link>
                    )}
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(id)}
                        className="text-xs font-bold text-[#8C6D53] hover:underline cursor-pointer"
                      >
                        {isAr ? "تحديد كمقروء" : "Mark Read"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="sh-card text-center py-10 text-sm text-[#6B7280]">
          {isAr ? "لا توجد تقييمات منشورة بعد." : "No published reviews yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <article key={rev.review_id || rev.id} className="sh-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#8C6D53] tabular-nums">
                  {"★".repeat(Number(rev.rating) || 5)} ({rev.rating}/5)
                </span>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {formatDate(rev.created_at, isAr ? "ar-EG" : "en-US")}
                </span>
              </div>
              {rev.comment && (
                <p className="text-xs text-[#4B5563] m-0 leading-relaxed">
                  {rev.comment}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}