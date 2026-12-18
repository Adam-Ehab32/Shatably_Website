import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button, ButtonLink, ConfirmDialog, Empty, Loadable, PageHead, Pager, Panel, Segmented, Status } from "@/components/ui";
import { clientName, MessageButton, OfferFacts, ProviderLine, RowLink, Rows, StagePlan } from "@/components/records";
import { InvitationsSkeleton, OfferDetailsSkeleton, OffersListSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { money, providerName } from "@/lib/format";
import { keepWhilePaging, tabQueries, useAction, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { statusMeta } from "@/lib/labels";
import { OfferActions } from "./PostDetails";

const OFFER_STATUSES = ["PENDING", "ACCEPTED", "REJECTED", "WITHDRAWN"];
const INVITATION_STATUSES = ["PENDING", "ACCEPTED", "DECLINED"];

export function StatusFilter({ statuses, kind, value, onChange, all = true }) {
  const { t } = useLang();
  return <Segmented className="mb-6" label={t("Status", "الحالة")} value={value ?? ""} onChange={onChange} options={[...(all ? [["", t("All", "الكل")]] : []), ...statuses.map((s) => [s, statusMeta(s, kind, t).label])]} />;
}

export function Offers() {
  const { user } = useAuth();
  const { t, lang } = useLang();
  const { filters, setFilter } = useFilters();
  const isProvider = user.role === "provider";
  const offers = useQuery({ queryKey: ["applications", filters], queryFn: () => api.applications.list(filters), placeholderData: keepWhilePaging(["applications", filters]) });
  usePrefetch(tabQueries("applications", api.applications.list, filters, ["", ...OFFER_STATUSES]));
  const title = isProvider ? t("My offers", "عروضي") : t("Offers", "العروض");
  useTitle(title);
  return (
    <div className="max-w-4xl">
      <PageHead title={title} />
      <StatusFilter statuses={OFFER_STATUSES} value={filters.status} onChange={(v) => setFilter("status", v)} />
      <Loadable query={offers} skeleton={<OffersListSkeleton showProvider={!isProvider} />} empty={
        <Empty title={t("No offers here", "لا توجد عروض هنا")} action={isProvider && <ButtonLink to="/posts">{t("Find jobs", "ابحث عن مشاريع")}</ButtonLink>}>
          {isProvider ? t("Offers you make on jobs will show up here.", "ستظهر هنا العروض التي تقدمها.") : t("Offers on your jobs will show up here.", "ستظهر هنا العروض المقدمة على مشاريعك.")}
        </Empty>
      }>
        {(data) => (
          <>
            <Rows>
              {data.items.map((app) => (
                <RowLink key={app.app_id} to={`/applications/${app.app_id}`}>
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                    <div className="min-w-0"><h3 className="text-[17px]" dir="auto">{app.jobPost.title}</h3>{!isProvider && <p className="text-sm text-ink-2" dir="auto">{providerName(app.provider)}</p>}</div>
                    <div className="flex items-center gap-3"><span className="font-medium">{money(app.bid, lang)}</span><Status value={app.status} /></div>
                  </div>
                  <div className="mt-2"><OfferFacts offer={app} /></div>
                </RowLink>
              ))}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
    </div>
  );
}

export function OfferDetails() {
  const { appId } = useParams();
  const { t, lang } = useLang();
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["applications", appId], queryFn: () => api.applications.get(appId) });
  useTitle(t("Offer", "عرض"));
  return (
    <Loadable query={query} skeleton={<OfferDetailsSkeleton />}>
      {({ application: app, permissions }) => (
        <div className="max-w-3xl space-y-6">
          <PageHead back={["/applications", user.role === "provider" ? t("My offers", "عروضي") : t("Offers", "العروض")]} title={app.jobPost.title} intro={<Status value={app.status} />} />
          <Panel className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <ProviderLine provider={app.provider} />
              <p className="font-display text-2xl font-medium">{money(app.bid, lang)}</p>
            </div>
            <OfferFacts offer={app} />
            {app.message && <p className="whitespace-pre-line" dir="auto">{app.message}</p>}
          </Panel>
          <Panel><h2 className="mb-5 text-lg">{t("Stages", "المراحل")}</h2><StagePlan milestones={app.milestones} /></Panel>
          <div className="flex flex-wrap items-center gap-2">
            {app.contract && <ButtonLink to={`/contracts/${app.contract.c_id}`} size="sm">{t("Open contract", "فتح العقد")}</ButtonLink>}
            {permissions.canEdit && <ButtonLink to={`/applications/${appId}/edit`} size="sm" variant="soft">{t("Edit offer", "تعديل العرض")}</ButtonLink>}
            <OfferActions app={{ ...app, permissions }} />
            <ButtonLink to={`/posts/${app.post_id}`} size="sm" variant="quiet">{t("View job", "عرض المشروع")}</ButtonLink>
            {user.role === "provider" && <MessageButton size="sm" body={{ client_id: app.jobPost.posted_by }} />}
            {user.role === "client" && <MessageButton size="sm" body={{ provider_id: app.provider_id }} />}
          </div>
        </div>
      )}
    </Loadable>
  );
}

export function Invitations() {
  const { user } = useAuth();
  const { t } = useLang();
  const { filters, setFilter } = useFilters();
  const [confirm, setConfirm] = useState(null);
  const isProvider = user.role === "provider";
  const invitations = useQuery({ queryKey: ["invitations", filters], queryFn: () => api.invitations.list(filters), placeholderData: keepWhilePaging(["invitations", filters]) });
  usePrefetch(tabQueries("invitations", api.invitations.list, filters, ["", ...INVITATION_STATUSES]));
  const done = { onSuccess: () => setConfirm(null) };
  const decline = useAction(({ id, reason }) => api.invitations.decline(id, reason), { success: t("Invitation declined", "تم رفض الدعوة"), ...done });
  const cancel = useAction((id) => api.invitations.cancel(id), { success: t("Invitation cancelled", "تم إلغاء الدعوة"), ...done });
  useTitle(t("Invitations", "الدعوات"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Invitations", "الدعوات")} />
      <StatusFilter statuses={INVITATION_STATUSES} value={filters.status} onChange={(v) => setFilter("status", v)} />
      <Loadable query={invitations} skeleton={<InvitationsSkeleton />} empty={<Empty title={t("No invitations", "لا توجد دعوات")}>{isProvider ? t("When a client asks for you by name, it shows up here.", "عندما يطلبك عميل بالاسم، ستظهر الدعوة هنا.") : t("Open one of your jobs to invite someone.", "افتح أحد مشاريعك لدعوة مقدم خدمة.")}</Empty>}>
        {(data) => (
          <>
            <div className="stagger space-y-4">
              {data.items.map((inv) => (
                <Panel as="article" key={inv.inv_id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[17px]" dir="auto">{inv.jobPost.title}</h2>
                      <p className="text-sm text-ink-2" dir="auto">{isProvider ? clientName(inv.jobPost.client) : providerName(inv.provider)}</p>
                    </div>
                    <Status value={inv.status} />
                  </div>
                  {inv.message && <p dir="auto">{inv.message}</p>}
                  <div className="flex flex-wrap gap-2">
                    {inv.permissions.canApply && <ButtonLink size="sm" to={`/posts/${inv.post_id}/apply`}>{t("Make an offer", "قدّم عرضًا")}</ButtonLink>}
                    <ButtonLink size="sm" variant="quiet" to={`/posts/${inv.post_id}`}>{t("View job", "عرض المشروع")}</ButtonLink>
                    {inv.permissions.canDecline && <Button size="sm" variant="plain" onClick={() => setConfirm({ title: t("Decline this invitation?", "رفض هذه الدعوة؟"), body: t("The client will be told.", "سيتم إخطار العميل."), action: t("Decline", "رفض"), danger: true, reason: t("Reason", "السبب"), run: (reason) => decline.mutate({ id: inv.inv_id, reason }) })}>{t("Decline", "رفض")}</Button>}
                    {inv.permissions.canCancel && <Button size="sm" variant="plain" onClick={() => setConfirm({ title: t("Cancel this invitation?", "إلغاء هذه الدعوة؟"), body: t("It will be removed from their list.", "ستُحذف من قائمته."), action: t("Cancel invitation", "إلغاء الدعوة"), danger: true, run: () => cancel.mutate(inv.inv_id) })}>{t("Cancel invitation", "إلغاء الدعوة")}</Button>}
                  </div>
                </Panel>
              ))}
            </div>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </>
        )}
      </Loadable>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={decline.isPending || cancel.isPending} />
    </div>
  );
}
