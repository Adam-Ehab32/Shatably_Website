import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, FileText, Mail, MessageCircle, ScrollText, ShieldCheck, Star, UserRound, Wallet } from "lucide-react";
import { Button, Empty, Loadable, PageHead, Pager, Segmented } from "@/components/ui";
import { Rows } from "@/components/records";
import { NotificationsListSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { ago } from "@/lib/format";
import { keepWhilePaging, tabQueries, useAction, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";

const TYPES = {
  NEW_APPLICATION: [FileText, "#d8e4cf", "New offer", "عرض جديد"],
  APPLICATION_STATUS: [FileText, "#eed3c2", "Offer update", "تحديث على عرض"],
  NEW_INVITATION: [Mail, "#d8e4cf", "Invitation", "دعوة"],
  INVITATION_STATUS: [Mail, "#eed3c2", "Invitation update", "تحديث على دعوة"],
  MILESTONE_STATUS: [ScrollText, "#d5e2e6", "Stage update", "تحديث على مرحلة"],
  PAYMENT_STATUS: [Wallet, "#f5e3b6", "Payment", "دفعة"],
  DOC_STATUS: [ShieldCheck, "#d8e4cf", "Verification", "التوثيق"],
  NEW_REVIEW: [Star, "#f5e3b6", "New review", "تقييم جديد"],
  NEW_MESSAGE: [MessageCircle, "#dfdcea", "New message", "رسالة جديدة"],
  ACCOUNT_STATUS: [UserRound, "#ece3d6", "Your account", "حسابك"],
  POST_STATUS: [BriefcaseBusiness, "#d5e2e6", "Job update", "تحديث على مشروع"],
};

export default function Notifications() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { filters, setFilter } = useFilters();
  const query = useQuery({ queryKey: ["notifications", filters], queryFn: () => api.notifications.list(filters), placeholderData: keepWhilePaging(["notifications", filters]) });
  usePrefetch(tabQueries("notifications", api.notifications.list, filters, ["", "UNREAD"]));
  const read = useAction((id) => api.notifications.markRead(id));
  // The API has no "mark all" call, so this marks the ones on this page
  const readPage = useAction((ids) => Promise.all(ids.map(api.notifications.markRead)));
  useTitle(t("Notifications", "الإشعارات"));
  const unread = (query.data?.items ?? []).filter((n) => n.status === "UNREAD").map((n) => n.notification_id);

  const open = (n) => {
    if (n.status === "UNREAD") read.mutate(n.notification_id);
    if (n.link) navigate(n.link, { viewTransition: true });
  };

  return (
    <div className="max-w-3xl">
      <PageHead title={t("Notifications", "الإشعارات")} action={unread.length > 0 && <Button size="sm" variant="quiet" busy={readPage.isPending} onClick={() => readPage.mutate(unread)}>{t("Mark these as read", "تحديد كمقروءة")}</Button>} />
      <Segmented className="mb-6" label={t("Show", "عرض")} value={filters.status ?? ""} onChange={(v) => setFilter("status", v)} options={[["", t("All", "الكل")], ["UNREAD", t("Unread", "غير مقروءة")]]} />
      <Loadable query={query} skeleton={<NotificationsListSkeleton />} empty={<Empty title={t("You're all caught up", "لا جديد لديك")} />}>
        {(data) => (
          <>
            <Rows>
              {data.items.map((n) => {
                const [Icon, color, en, ar] = TYPES[n.type] ?? TYPES.ACCOUNT_STATUS;
                const isNew = n.status === "UNREAD";
                return (
                  <li key={n.notification_id}>
                    <button type="button" onClick={() => open(n)} className="flex w-full items-center gap-4 px-5 py-4 text-start transition-colors duration-300 hover:bg-sand/50 focus-visible:-outline-offset-2 sm:px-7">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full tint" style={{ "--tint": color }}><Icon size={19} strokeWidth={1.6} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-3 text-sm text-ink-3"><span>{t(en, ar)}</span><span className="shrink-0">{ago(n.created_at, lang)}</span></span>
                        <span className={`block ${isNew ? "font-medium" : "text-ink-2"}`} dir="auto">{n.message}</span>
                      </span>
                      <span className={`size-2.5 shrink-0 rounded-full transition-colors duration-500 ${isNew ? "bg-clay" : "bg-transparent"}`}>{isNew && <span className="sr-only">{t("Unread", "غير مقروء")}</span>}</span>
                    </button>
                  </li>
                );
              })}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
    </div>
  );
}
