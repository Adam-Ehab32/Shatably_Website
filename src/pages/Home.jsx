import { useQueries, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { ButtonLink, Empty, Loadable, Notice, PageHead } from "@/components/ui";
import { PostListSkeleton, PostRow, RowLink, Rows } from "@/components/records";
import { NextStepsSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";
import { money, providerName } from "@/lib/format";
import { useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";

export default function Home() {
  const { user } = useAuth();
  if (user.role === "admin") {
    return <Navigate to={homeFor(user)} replace />;
  }
  return <MemberHome user={user} />;
}

// Everything waiting on this person, gathered from offers, stages, payments and invitations
function useNextSteps(isClient) {
  const { t, lang } = useLang();
  const pending = useQuery({
    queryKey: isClient ? ["applications", { status: "PENDING" }] : ["invitations", { status: "PENDING" }],
    queryFn: () => (isClient ? api.applications : api.invitations).list({ status: "PENDING" }),
  });
  const active = useQuery({ queryKey: ["contracts", { status: "ACTIVE" }], queryFn: () => api.contracts.list({ status: "ACTIVE" }) });
  const details = useQueries({
    queries: (active.data?.items ?? []).slice(0, 8).map(({ c_id }) => ({ queryKey: ["contracts", c_id], queryFn: () => api.contracts.get(c_id) })),
  });

  const steps = [];
  details.forEach(({ data }) => {
    if (!data) return;
    const to = `/contracts/${data.contract.c_id}`;
    data.milestones.forEach((m) => {
      if (isClient && m.status === "SUBMITTED") {
        steps.push({ key: m.m_id, to, dot: "#e0a458", title: t(`Review "${m.title}"`, `راجع "${m.title}"`), note: t(`${data.counterpart.name} says this stage is done`, `${data.counterpart.name} أنهى هذه المرحلة`) });
      }
      if (!isClient && m.status === "REJECTED") {
        steps.push({ key: m.m_id, to, dot: "#c9837b", title: t(`Changes requested on "${m.title}"`, `مطلوب تعديلات في "${m.title}"`), note: data.post.title });
      }
      if (isClient && m.permissions.canUploadPayment) {
        steps.push({ key: `${m.m_id}-pay`, to, dot: "var(--color-clay)", title: t(`Pay ${money(m.payment.total_amount, lang)} for "${m.title}"`, `ادفع ${money(m.payment.total_amount, lang)} عن "${m.title}"`), note: m.payment.status === "REJECTED" ? t("The last receipt was rejected", "تم رفض الإيصال السابق") : t("Then upload the transfer receipt", "ثم ارفع إيصال التحويل") });
      }
    });
    const next = data.milestones.find((m) => m.status !== "COMPLETED");
    if (!isClient && next && ["PENDING", "IN_PROGRESS"].includes(next.status)) {
      steps.push({ key: next.m_id, to, dot: "#8fb0be", title: next.status === "PENDING" ? t(`Start "${next.title}"`, `ابدأ "${next.title}"`) : t(`Finish "${next.title}"`, `أكمل "${next.title}"`), note: data.post.title });
    }
  });
  (pending.data?.items ?? []).forEach((item) => {
    steps.push(
      isClient
        ? { key: item.app_id, to: `/posts/${item.post_id}`, dot: "#8aa893", title: t(`New offer from ${providerName(item.provider)}`, `عرض جديد من ${providerName(item.provider)}`), note: `${money(item.bid, lang)} ${t("for", "عن")} \u2068${item.jobPost.title}\u2069` }
        : { key: item.inv_id, to: `/posts/${item.post_id}`, dot: "#8aa893", title: t(`You're invited to "${item.jobPost.title}"`, `لديك دعوة لمشروع "${item.jobPost.title}"`), note: item.message }
    );
  });
  return { steps, isPending: pending.isPending || active.isPending || details.some((d) => d.isPending), active };
}

function MemberHome({ user }) {
  const { t, isAr } = useLang();
  const isClient = user.role === "client";
  const next = useNextSteps(isClient);
  const jobs = useQuery({
    queryKey: ["posts", isClient ? { limit: 4 } : "recommended"],
    queryFn: () => (isClient ? api.posts.list({ limit: 4 }) : api.posts.recommended()),
  });
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  useTitle(t("Home", "الرئيسية"));

  return (
    <div className="max-w-4xl space-y-12">
      <PageHead
        title={t(`Hello, ${user.fname}`, `أهلًا، ${user.fname}`)}
        action={isClient && <ButtonLink to="/posts/new"><Plus size={18} />{t("Post a job", "أضف مشروعًا")}</ButtonLink>}
      />

      {!isClient && user.provider?.doc_status !== "APPROVED" && (
        <Notice
          tone={user.provider.doc_status === "REJECTED" ? "rose" : "honey"}
          title={user.provider.doc_status === "REJECTED" ? t("Your papers were not accepted", "لم يتم قبول أوراقك") : t("Your account isn't verified yet", "حسابك غير موثّق بعد")}
          action={<ButtonLink to="/settings?tab=verification" size="sm" className="!bg-ink !text-plaster">{t("Upload papers", "ارفع الأوراق")}</ButtonLink>}
        >
          {t("You can look around now. Making offers opens once our team approves your papers.", "يمكنك التصفح الآن. تقديم العروض يُفتح بعد موافقة فريقنا على أوراقك.")}
        </Notice>
      )}

      <section>
        <h2 className="mb-4 text-xl">{t("Waiting for you", "في انتظارك")}</h2>
        {next.isPending ? (
          <NextStepsSkeleton count={3} />
        ) : next.steps.length === 0 ? (
          <p className="rounded-3xl bg-sand/60 px-7 py-8 text-ink-2">{t("Nothing needs your attention right now.", "لا يوجد ما يحتاج انتباهك الآن.")}</p>
        ) : (
          <Rows>
            {next.steps.slice(0, 6).map((step) => (
              <RowLink key={step.key} to={step.to}>
                <span className="flex items-center gap-4">
                  <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: step.dot }} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium" dir="auto">{step.title}</span>
                    {step.note && <span className="line-clamp-2 text-sm text-ink-2" dir="auto">{step.note}</span>}
                  </span>
                  <Chevron size={18} className="shrink-0 text-ink-3" aria-hidden="true" />
                </span>
              </RowLink>
            ))}
          </Rows>
        )}
      </section>

      {next.active.data?.items.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl">{t("Under way", "قيد التنفيذ")}</h2>
          <div className="stagger grid gap-4 sm:grid-cols-2">
            {next.active.data.items.slice(0, 4).map((c) => <ContractCard key={c.c_id} contract={c} />)}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl">{isClient ? t("Your jobs", "مشاريعك") : t("Jobs that suit you", "مشاريع تناسبك")}</h2>
          <Link to="/posts" viewTransition className="text-sm font-medium text-clay hover:underline">{t("See all", "عرض الكل")}</Link>
        </div>
        <Loadable
          query={jobs}
          skeleton={<PostListSkeleton count={2} showStatus={isClient} />}
          empty={
            isClient ? (
              <Empty title={t("What would you like to change at home?", "ما الذي تود تغييره في بيتك؟")} action={<ButtonLink to="/posts/new">{t("Post your first job", "أضف أول مشروع")}</ButtonLink>}>
                {t("Describe the work and professionals will send you offers.", "اكتب المطلوب وسيرسل إليك مقدمو الخدمة عروضهم.")}
              </Empty>
            ) : (
              <Empty title={t("No matching jobs today", "لا توجد مشاريع مناسبة اليوم")} action={<ButtonLink to="/posts" variant="quiet">{t("Browse all jobs", "تصفح كل المشاريع")}</ButtonLink>}>
                {t("New jobs in your trades will show up here.", "ستظهر هنا المشاريع الجديدة في تخصصاتك.")}
              </Empty>
            )
          }
        >
          {(data) => <Rows>{data.items.slice(0, 4).map((post) => <PostRow key={post.post_id} post={post} showStatus={isClient} />)}</Rows>}
        </Loadable>
      </section>
    </div>
  );
}

export function Progress({ completed, total }) {
  const { t } = useLang();
  return (
    <div>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-700 ${i < completed ? "bg-[#8aa893]" : "bg-sand"}`} />
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-2">{t(`${completed} of ${total} stages approved`, `تم اعتماد ${completed} من ${total} مراحل`)}</p>
    </div>
  );
}

function ContractCard({ contract }) {
  return (
    <Link to={`/contracts/${contract.c_id}`} viewTransition className="block rounded-3xl bg-paper p-6 ring-1 ring-line transition duration-500 ease-soft hover:-translate-y-0.5 hover:ring-line-strong">
      <h3 className="text-[17px]" dir="auto">{contract.post.title}</h3>
      <p className="mb-5 text-sm text-ink-2" dir="auto">{contract.counterpart?.name}</p>
      <Progress {...contract.progress} />
    </Link>
  );
}
