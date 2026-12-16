import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { invitationService } from "../../services/invitationsService.js";
import { INVITATION_STATUSES } from "../../constants/statuses.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ProviderInvitationsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [decliningId, setDecliningId] = useState(null);

  const loadInvitations = useCallback(async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const res = await invitationService.list({ limit: 30 });
      setInvitations(res?.data?.items || res?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const handleDecline = async (invId) => {
    try {
      setDecliningId(invId);
      await invitationService.updateStatus(invId, {
        status: INVITATION_STATUSES.DECLINED,
      });
      loadInvitations();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setDecliningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="sh-card">
        <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
          {isAr ? "الدعوات المباشرة من العملاء" : "DIRECT CLIENT INVITATIONS"}
        </span>
        <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
          {isAr ? "دعوات المشاريع الموجهة إليك" : "Direct Project Invitations"}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1 mb-0">
          {isAr
            ? "لقبول الدعوة، قدّم عرضك الفني والمالي ومراحل التنفيذ للمشروع؛ أو اعتذر عن الدعوة."
            : "Accept an invitation by submitting your milestone bid for the project, or decline if unavailable."}
        </p>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="sh-card space-y-2">
              <div className="sh-skeleton h-5 w-1/2" />
              <div className="sh-skeleton h-4 w-3/4" />
            </div>
          ))}
        </div>
      ) : invitations.length === 0 ? (
        <div className="sh-card text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#374151] m-0">
            {isAr ? "لا توجد دعوات مباشرة حالياً" : "No direct invitations yet"}
          </p>
          <Link to="/jobs" className="sh-btn sh-btn--bronze">
            {isAr ? "تصفح المشاريع المفتوحة" : "Browse Open Jobs"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {invitations.map((inv) => {
            const post = inv.jobPost || {};
            const client = post.client || {};
            const clientName = [client.fname, client.lname].filter(Boolean).join(" ");

            return (
              <article
                key={inv.inv_id}
                className="sh-card flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-[#374151] m-0">
                      {post.title || (isAr ? "مشروع تشطيب" : "Finishing Project")}
                    </h2>
                    <Badge status={inv.status} lang={lang} />
                  </div>

                  <p className="text-xs text-[#6B7280] m-0 tabular-nums">
                    {clientName && (
                      <>
                        {isAr ? "العميل: " : "Client: "}
                        <strong className="text-[#374151]">{clientName}</strong> ·{" "}
                      </>
                    )}
                    {post.location && <>{post.location} · </>}
                    {post.budget && (
                      <>
                        {isAr ? "الميزانية: " : "Budget: "}
                        <strong className="text-[#374151]">
                          {formatCurrency(post.budget, "EGP")}
                        </strong>{" "}
                        ·{" "}
                      </>
                    )}
                    {inv.created_at && formatDate(inv.created_at, isAr ? "ar-EG" : "en-US")}
                  </p>

                  {inv.message && (
                    <p className="text-xs text-[#4B5563] bg-[#F7F6F3] border border-[#E2E0DC] rounded-lg p-2.5 mt-2 mb-0">
                      “{inv.message}”
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {inv.status === INVITATION_STATUSES.PENDING && (
                    <>
                      <Link
                        to={`/provider/jobs/${inv.post_id}/apply`}
                        className="sh-btn sh-btn--bronze !min-h-9 !text-xs"
                      >
                        {isAr ? "قبول وتقديم عرض" : "Accept & Submit Bid"}
                      </Link>
                      <button
                        type="button"
                        disabled={decliningId === inv.inv_id}
                        onClick={() => handleDecline(inv.inv_id)}
                        className="sh-btn !min-h-9 !text-xs !text-[#9E4747]"
                      >
                        {decliningId === inv.inv_id
                          ? isAr
                            ? "جاري الرفض..."
                            : "Declining..."
                          : isAr
                          ? "اعتذار"
                          : "Decline"}
                      </button>
                    </>
                  )}

                  {inv.status === INVITATION_STATUSES.ACCEPTED && (
                    <Link
                      to="/proposals"
                      className="sh-btn !min-h-9 !text-xs"
                    >
                      {isAr ? "عرض طلبي المقدم" : "View My Proposal"}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}