// Layout-matched skeletons shared by route Suspense boundaries and page Loadable states
import { useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { PostListSkeleton, ProviderLineSkeleton, RowsSkeleton, StagePlanSkeleton } from "./records";
import { Bone, FieldSkeleton, LoadingBox, PageHeadSkeleton, Panel } from "./ui";

const cx = (...parts) => parts.filter(Boolean).join(" ");
const times = (n) => Array.from({ length: n }, (_, i) => i);

const TAB_WIDTHS = ["w-14", "w-20", "w-24", "w-20", "w-24"];
function SegmentedSkeleton({ count = 4, className = "mb-6" }) {
  return (
    <div aria-hidden="true" className={cx("inline-flex max-w-full gap-1 overflow-hidden rounded-full bg-sand p-1", className)}>
      {times(count).map((i) => (
        <Bone key={i} deep className={cx("h-9 rounded-full", TAB_WIDTHS[i % TAB_WIDTHS.length])} />
      ))}
    </div>
  );
}

function SearchFilterSkeleton({ withFilter = true, className = "mb-6" }) {
  return (
    <div aria-hidden="true" className={cx("flex flex-wrap gap-3", className)}>
      <Bone className="h-[46px] min-w-56 flex-1 rounded-full" />
      {withFilter && <Bone className="h-[46px] w-28 shrink-0 rounded-full" />}
    </div>
  );
}

function ProgressSkeleton({ segments = 4 }) {
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        {times(segments).map((i) => (
          <Bone key={i} className="h-2 flex-1 rounded-full" />
        ))}
      </div>
      <Bone className="h-3.5 w-36 max-w-full rounded-md" />
    </div>
  );
}

/* ── Home ────────────────────────────────────────────── */

const STEP_TITLES = ["w-56", "w-48", "w-64"];
const STEP_NOTES = ["w-72", "w-60", "w-52"];

export function NextStepsSkeleton({ count = 3, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex items-center gap-4 px-5 py-5 sm:px-7">
          <Bone className="size-3 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Bone className={cx("h-4 max-w-[85%] rounded-md", STEP_TITLES[i % STEP_TITLES.length])} />
            <Bone className={cx("h-3.5 max-w-[70%] rounded-md", STEP_NOTES[i % STEP_NOTES.length])} />
          </div>
          <Bone className="size-4 shrink-0 rounded-full" />
        </div>
      )}
    </RowsSkeleton>
  );
}

/* ── Jobs & post details ─────────────────────────────── */

const POST_TITLES = ["w-56", "w-64", "w-48", "w-60"];
const TRADE_PILLS = [["w-20", "w-24"], ["w-24", "w-16", "w-20"], ["w-20", "w-28"], ["w-24", "w-20"]];
const PROVIDER_NAMES = ["w-44", "w-52", "w-40", "w-48"];

export function PostDetailsSkeleton({ showOffers = false, showPostedBy = false, nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-5xl">
      <PageHeadSkeleton
        back
        intro={
          <>
            <Bone className="h-6 w-20 rounded-full" />
            <Bone className="h-4 w-32 rounded-md" />
            <Bone className="h-4 w-16 rounded-md" />
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <Panel className="space-y-6">
            <div className="space-y-2.5">
              <Bone className="h-4 w-full rounded-md" />
              <Bone className="h-4 w-[90%] rounded-md" />
              <Bone className="h-4 w-[68%] rounded-md" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Bone className="h-6 w-20 rounded-full" />
              <Bone className="h-6 w-24 rounded-full" />
              <Bone className="h-6 w-16 rounded-full" />
            </div>
            <Bone className="aspect-[16/10] w-full rounded-3xl" />
          </Panel>
          {showOffers && (
            <section className="space-y-4">
              <Bone className="h-6 w-28 rounded-md" />
              <Panel className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1"><ProviderLineSkeleton /></div>
                  <Bone className="h-7 w-28 rounded-md" />
                </div>
                <div className="flex flex-wrap gap-5">
                  <Bone className="h-4 w-28 rounded-md" />
                  <Bone className="h-4 w-20 rounded-md" />
                </div>
                <Bone className="h-4 w-4/5 rounded-md" />
                <div className="flex flex-wrap gap-2">
                  <Bone className="h-9 w-24 rounded-full" />
                  <Bone className="h-9 w-24 rounded-full" />
                </div>
              </Panel>
            </section>
          )}
        </div>

        <Panel as="aside" className="space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <Bone className="h-3.5 w-16 rounded-md" />
            <Bone className="h-8 w-36 rounded-md" />
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5"><Bone className="h-3.5 w-16 rounded-md" /><Bone className="h-4 w-28 rounded-md" /></div>
            <div className="space-y-1.5"><Bone className="h-3.5 w-14 rounded-md" /><Bone className="h-4 w-20 rounded-md" /></div>
            {showPostedBy && <div className="space-y-1.5"><Bone className="h-3.5 w-20 rounded-md" /><Bone className="h-4 w-32 rounded-md" /></div>}
          </div>
          <div className="flex flex-col gap-2">
            <Bone className="h-11 w-full rounded-full" />
            <Bone className="h-11 w-full rounded-full" />
          </div>
        </Panel>
      </div>
    </LoadingBox>
  );
}

export function InviteListSkeleton({ count = 3 }) {
  return (
    <LoadingBox>
      <ul className="divide-y divide-line">
        {times(count).map((i) => (
          <li key={i} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0 flex-1"><ProviderLineSkeleton /></div>
            <Bone className="h-9 w-20 shrink-0 rounded-full" />
          </li>
        ))}
      </ul>
    </LoadingBox>
  );
}

/* ── Forms (post & offer) ────────────────────────────── */

const PICKER_WIDTHS = ["w-24", "w-28", "w-20", "w-24", "w-28", "w-24", "w-20", "w-28"];

export function PostFormSkeleton({ editing = false, nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-3xl space-y-6">
      <PageHeadSkeleton back titleWidth={editing ? "w-36" : "w-44"} />
      <Panel className="space-y-6">
        <FieldSkeleton labelWidth="w-36" />
        <FieldSkeleton labelWidth="w-20" controlClass="h-32" />
      </Panel>
      <Panel>
        <Bone className="h-5 w-36 rounded-md" />
        <Bone className="mt-2 mb-5 h-4 w-72 max-w-full rounded-md" />
        <div className="flex flex-wrap gap-2">
          {PICKER_WIDTHS.map((w, i) => (
            <Bone key={i} className={cx("h-10 rounded-full", w)} />
          ))}
        </div>
        {editing && (
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {["w-24", "w-28"].map((w, i) => (
              <li key={i} className="flex items-center justify-between gap-4 py-3">
                <Bone className={cx("h-4 rounded-md", w)} />
                <div className="flex items-center gap-2">
                  <Bone className="size-8 rounded-full" />
                  <Bone className="h-4 w-6 rounded-md" />
                  <Bone className="size-8 rounded-full" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel className="grid gap-6 sm:grid-cols-2">
        <FieldSkeleton labelWidth="w-20" />
        <FieldSkeleton labelWidth="w-16" />
        <FieldSkeleton labelWidth="w-24" />
        <FieldSkeleton labelWidth="w-28" />
      </Panel>
      {!editing && (
        <Panel>
          <Bone className="mb-4 h-5 w-24 rounded-md" />
          <Bone className="h-28 w-full rounded-2xl" />
        </Panel>
      )}
      <div className="flex justify-end"><Bone className="h-11 w-36 rounded-full" /></div>
    </LoadingBox>
  );
}

export function OfferFormSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-3xl space-y-6">
      <PageHeadSkeleton back titleWidth="w-44" intro={<Bone className="h-4 w-56 max-w-full rounded-md" />} />
      <Panel className="grid gap-6 sm:grid-cols-2">
        <FieldSkeleton labelWidth="w-20" />
        <FieldSkeleton labelWidth="w-16" />
        <FieldSkeleton labelWidth="w-36" controlClass="h-28" className="sm:col-span-2" />
      </Panel>
      <section>
        <Bone className="h-6 w-24 rounded-md" />
        <Bone className="mt-2 mb-4 h-4 w-80 max-w-full rounded-md" />
        <Panel className="space-y-4">
          <Bone className="h-5 w-20 rounded-md" />
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldSkeleton labelWidth="w-28" className="sm:col-span-2" />
            <FieldSkeleton labelWidth="w-24" />
            <FieldSkeleton labelWidth="w-20" />
            <FieldSkeleton labelWidth="w-16" controlClass="h-20" className="sm:col-span-2" />
          </div>
        </Panel>
        <Bone className="mt-4 h-11 w-36 rounded-full" />
      </section>
      <div className="sticky bottom-[76px] z-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sand px-6 py-4 lg:bottom-6">
        <div className="space-y-1.5">
          <Bone deep className="h-3.5 w-20 rounded-md" />
          <Bone deep className="h-6 w-28 rounded-md" />
        </div>
        <Bone deep className="h-11 w-32 rounded-full" />
      </div>
    </LoadingBox>
  );
}

/* ── Offers & invitations ────────────────────────────── */

export function OffersListSkeleton({ showProvider = false, count = 4, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Bone className={cx("h-5 max-w-[75%] rounded-md", POST_TITLES[i % POST_TITLES.length])} />
              {showProvider && <Bone className="h-4 w-36 rounded-md" />}
            </div>
            <div className="flex items-center gap-3">
              <Bone className="h-5 w-24 rounded-md" />
              <Bone className="h-6 w-20 rounded-full" />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-5">
            <Bone className="h-4 w-28 rounded-md" />
            <Bone className="h-4 w-20 rounded-md" />
          </div>
        </div>
      )}
    </RowsSkeleton>
  );
}

export function OfferDetailsSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-3xl space-y-6">
      <PageHeadSkeleton back intro={<Bone className="h-6 w-20 rounded-full" />} />
      <Panel className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1"><ProviderLineSkeleton /></div>
          <Bone className="h-8 w-32 rounded-md" />
        </div>
        <div className="flex flex-wrap gap-5">
          <Bone className="h-4 w-28 rounded-md" />
          <Bone className="h-4 w-20 rounded-md" />
        </div>
        <div className="space-y-2">
          <Bone className="h-4 w-full rounded-md" />
          <Bone className="h-4 w-4/5 rounded-md" />
        </div>
      </Panel>
      <Panel>
        <Bone className="mb-5 h-5 w-24 rounded-md" />
        <StagePlanSkeleton count={3} />
      </Panel>
      <div className="flex flex-wrap gap-2">
        <Bone className="h-9 w-24 rounded-full" />
        <Bone className="h-9 w-24 rounded-full" />
        <Bone className="h-9 w-24 rounded-full" />
      </div>
    </LoadingBox>
  );
}

export function InvitationsSkeleton({ count = 3, nested = false }) {
  return (
    <LoadingBox nested={nested} className="space-y-4">
      {times(count).map((i) => (
        <Panel key={i} className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Bone className={cx("h-5 max-w-[75%] rounded-md", POST_TITLES[i % POST_TITLES.length])} />
              <Bone className="h-4 w-36 rounded-md" />
            </div>
            <Bone className="h-6 w-20 rounded-full" />
          </div>
          <Bone className="h-4 w-3/4 rounded-md" />
          <div className="flex flex-wrap gap-2">
            <Bone className="h-9 w-28 rounded-full" />
            <Bone className="h-9 w-24 rounded-full" />
          </div>
        </Panel>
      ))}
    </LoadingBox>
  );
}

/* ── Providers & profile ─────────────────────────────── */

export function ProvidersListSkeleton({ count = 4, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex gap-4 px-5 py-5 sm:px-7">
          <Bone className="size-14 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Bone className={cx("h-5 max-w-[65%] rounded-md", PROVIDER_NAMES[i % PROVIDER_NAMES.length])} />
              <Bone className="h-4 w-24 rounded-md" />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Bone className="h-3.5 w-32 rounded-md" />
              <Bone className="h-3.5 w-12 rounded-md" />
            </div>
            <div className="mt-3 space-y-2">
              <Bone className="h-4 w-full rounded-md" />
              <Bone className="h-4 w-[78%] rounded-md" />
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {TRADE_PILLS[i % TRADE_PILLS.length].map((w, j) => (
                <Bone key={j} className={cx("h-6 rounded-full", w)} />
              ))}
            </div>
          </div>
        </div>
      )}
    </RowsSkeleton>
  );
}

export function PortfolioSkeleton({ count = 3, nested = false }) {
  const shown = Math.min(Math.max(count, 1), 6);
  return (
    <LoadingBox nested={nested}>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {times(shown).map((i) => (
          <li key={i}>
            <Bone className="aspect-[4/3] w-full rounded-3xl" />
            <Bone className={cx("mt-3 h-4 rounded-md", i === 1 ? "w-2/3" : "w-3/4")} />
            <Bone className="mt-1.5 h-3.5 w-20 rounded-md" />
          </li>
        ))}
      </ul>
    </LoadingBox>
  );
}

export function ReviewsSkeleton({ count = 2, nested = false }) {
  return (
    <LoadingBox nested={nested}>
      <ul className="grid gap-4 sm:grid-cols-2">
        {times(count).map((i) => (
          <Panel as="li" key={i} className="!p-6 space-y-3">
            <Bone className="h-4 w-16 rounded-md" />
            <div className="space-y-2">
              <Bone className="h-4 w-full rounded-md" />
              <Bone className="h-4 w-4/5 rounded-md" />
            </div>
            <Bone className="h-3.5 w-36 rounded-md" />
          </Panel>
        ))}
      </ul>
    </LoadingBox>
  );
}

export function ProviderProfileSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-4xl space-y-10">
      <header className="flex flex-wrap items-center gap-5">
        <Bone className="size-20 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 basis-44 space-y-2.5">
          <Bone className="h-8 w-56 max-w-full rounded-lg" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Bone className="h-4 w-36 rounded-md" />
            <Bone className="h-4 w-14 rounded-md" />
          </div>
        </div>
        <Bone className="h-11 w-32 rounded-full" />
      </header>
      <Panel className="space-y-6">
        <div className="space-y-2.5">
          <Bone className="h-4 w-full rounded-md" />
          <Bone className="h-4 w-[88%] rounded-md" />
          <Bone className="h-4 w-[62%] rounded-md" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Bone className="h-6 w-20 rounded-full" />
          <Bone className="h-6 w-24 rounded-full" />
          <Bone className="h-6 w-20 rounded-full" />
        </div>
        <div className="grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
          {times(6).map((i) => (
            <div key={i} className="space-y-1.5">
              <Bone className="h-3.5 w-20 rounded-md" />
              <Bone className="h-4 w-32 rounded-md" />
            </div>
          ))}
        </div>
      </Panel>
      <section className="space-y-4">
        <Bone className="h-6 w-36 rounded-md" />
        <PortfolioSkeleton count={3} nested />
      </section>
      <section className="space-y-4">
        <Bone className="h-6 w-28 rounded-md" />
        <ReviewsSkeleton count={2} nested />
      </section>
    </LoadingBox>
  );
}

export function ProjectFormSkeleton() {
  return (
    <LoadingBox className="space-y-5">
      <FieldSkeleton labelWidth="w-20" />
      <FieldSkeleton labelWidth="w-16" />
      <FieldSkeleton labelWidth="w-24" controlClass="h-24" />
      <Bone className="h-28 w-full rounded-2xl" />
      <div className="flex justify-end"><Bone className="h-11 w-32 rounded-full" /></div>
    </LoadingBox>
  );
}

/* ── Contracts ───────────────────────────────────────── */

export function ContractsListSkeleton({ count = 4, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-[1fr_220px] sm:items-center sm:px-7">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Bone className={cx("h-5 max-w-[70%] rounded-md", POST_TITLES[i % POST_TITLES.length])} />
              <Bone className="h-6 w-20 rounded-full" />
            </div>
            <Bone className="h-4 w-44 max-w-[80%] rounded-md" />
          </div>
          <ProgressSkeleton segments={4} />
        </div>
      )}
    </RowsSkeleton>
  );
}

export function ContractDetailsSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="max-w-5xl">
      <PageHeadSkeleton
        back
        intro={
          <>
            <Bone className="h-6 w-20 rounded-full" />
            <Bone className="h-4 w-32 rounded-md" />
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ol>
          {times(3).map((i) => (
            <li key={i} className="relative flex gap-4 pb-6 last:pb-0 sm:gap-6">
              {i < 2 && <span aria-hidden="true" className="absolute start-[19px] top-12 bottom-0 w-0.5 rounded-full bg-line" />}
              <Bone className="relative mt-5 size-10 shrink-0 rounded-full" />
              <Panel as="div" className="min-w-0 flex-1 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0 space-y-1.5">
                    <Bone className={cx("h-5 max-w-full rounded-md", ["w-44", "w-52", "w-40"][i])} />
                    <Bone className="h-4 w-28 rounded-md" />
                  </div>
                  <Bone className="h-5 w-20 rounded-md" />
                </div>
                <Bone className="h-4 w-5/6 rounded-md" />
                <div className="flex flex-wrap gap-2">
                  <Bone className="h-6 w-24 rounded-full" />
                  <Bone className="h-6 w-20 rounded-full" />
                </div>
                {i === 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                    <Bone className="h-9 w-28 rounded-full" />
                  </div>
                )}
              </Panel>
            </li>
          ))}
        </ol>
        <Panel as="aside" className="space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <Bone className="h-3.5 w-24 rounded-md" />
            <Bone className="h-8 w-36 rounded-md" />
          </div>
          <ProgressSkeleton segments={4} />
          <div className="space-y-4">
            <div className="space-y-1.5"><Bone className="h-3.5 w-16 rounded-md" /><Bone className="h-4 w-28 rounded-md" /></div>
            <div className="space-y-1.5"><Bone className="h-3.5 w-16 rounded-md" /><Bone className="h-4 w-20 rounded-md" /></div>
          </div>
          <div className="space-y-2 border-t border-line pt-5">
            <Bone className="h-3.5 w-20 rounded-md" />
            <Bone className="h-4 w-36 rounded-md" />
            <Bone className="h-4 w-28 rounded-md" />
            <Bone className="h-4 w-44 max-w-full rounded-md" />
          </div>
          <Bone className="h-11 w-full rounded-full" />
        </Panel>
      </div>
    </LoadingBox>
  );
}

/* ── Chats ───────────────────────────────────────────── */

const BUBBLES = [
  [false, "h-12 w-56"],
  [true, "h-14 w-64"],
  [false, "h-11 w-44"],
  [true, "h-16 w-72"],
  [false, "h-12 w-52"],
];

export function ThreadMessagesSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="space-y-3">
      <div className="flex justify-center py-2"><Bone className="h-3.5 w-24 rounded-full" /></div>
      {BUBBLES.map(([mine, size], i) => (
        <div key={i} className={cx("flex", mine && "justify-end")}>
          <Bone className={cx("max-w-[80%] rounded-3xl", mine ? "rounded-ee-lg" : "rounded-es-lg", size)} />
        </div>
      ))}
    </LoadingBox>
  );
}

export function ChatsSkeleton({ hasChat = false, nested = false }) {
  return (
    <LoadingBox nested={nested} className="flex h-[calc(100dvh-190px)] min-h-[420px] overflow-hidden rounded-3xl bg-paper ring-1 ring-line lg:h-[calc(100dvh-130px)]">
      <div className={cx("w-full shrink-0 overflow-hidden border-line p-2 md:block md:w-80 md:border-e", hasChat && "hidden")}>
        <div className="px-4 pt-4 pb-3"><Bone className="h-6 w-28 rounded-md" /></div>
        {times(5).map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl px-3 py-3">
            <Bone className="size-11 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Bone className={cx("h-4 rounded-md", ["w-28", "w-36", "w-24", "w-32", "w-28"][i])} />
                <Bone className="h-3 w-10 rounded-md" />
              </div>
              <Bone className={cx("h-3.5 max-w-full rounded-md", ["w-44", "w-36", "w-48", "w-32", "w-40"][i])} />
            </div>
          </div>
        ))}
      </div>
      {hasChat ? (
        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
            <Bone className="size-11 shrink-0 rounded-full md:hidden" />
            <Bone className="size-11 shrink-0 rounded-full" />
            <Bone className="h-5 w-36 rounded-md" />
          </header>
          <div className="flex-1 overflow-hidden px-4 py-5 sm:px-6">
            <ThreadMessagesSkeleton nested />
          </div>
          <div className="flex items-end gap-2 border-t border-line p-3 sm:p-4">
            <Bone className="h-[46px] flex-1 rounded-3xl" />
            <Bone className="size-[46px] shrink-0 rounded-full" />
          </div>
        </section>
      ) : (
        <div className="hidden flex-1 place-items-center md:grid">
          <Bone className="h-4 w-40 rounded-md" />
        </div>
      )}
    </LoadingBox>
  );
}

/* ── Payments & notifications ────────────────────────── */

export function PaymentsListSkeleton({ isProvider = false, count = 4, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Bone className={cx("h-5 max-w-[65%] rounded-md", ["w-48", "w-56", "w-44", "w-52"][i % 4])} />
              <Bone className="h-4 w-60 max-w-[85%] rounded-md" />
            </div>
            <div className="space-y-1.5 text-end">
              <Bone className="ms-auto h-5 w-24 rounded-md" />
              {!isProvider && <Bone className="ms-auto h-3.5 w-28 rounded-md" />}
            </div>
          </div>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <Bone className="h-6 w-28 rounded-full" />
            {!isProvider && <Bone className="h-9 w-24 rounded-full" />}
          </div>
        </div>
      )}
    </RowsSkeleton>
  );
}

const NOTIF_WIDTHS = ["w-80", "w-64", "w-72", "w-60", "w-76"];

export function NotificationsListSkeleton({ count = 5, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex items-center gap-4 px-5 py-4 sm:px-7">
          <Bone className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex justify-between gap-3">
              <Bone className="h-3.5 w-24 rounded-md" />
              <Bone className="h-3.5 w-16 rounded-md" />
            </div>
            <Bone className={cx("h-4 max-w-[85%] rounded-md", NOTIF_WIDTHS[i % NOTIF_WIDTHS.length])} />
          </div>
          {i < 2 ? <Bone className="size-2.5 shrink-0 rounded-full" /> : <span aria-hidden="true" className="size-2.5 shrink-0" />}
        </div>
      )}
    </RowsSkeleton>
  );
}

/* ── Admin: Overview ─────────────────────────────────── */

const BLOCK_LEVELS = [3, 5, 4, 7, 6, 9, 5, 8, 10, 6, 7, 4];

export function BlockChartSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <Bone className="h-5 w-36 rounded-md" />
          <Bone className="h-4 w-48 rounded-md" />
        </div>
        <div className="flex items-center gap-1">
          <div aria-hidden="true" className="inline-flex gap-1 rounded-full bg-sand p-1">
            <Bone deep className="h-9 w-24 rounded-full" />
            <Bone deep className="h-9 w-20 rounded-full" />
          </div>
          <Bone className="size-11 shrink-0 rounded-full" />
        </div>
      </div>
      <div className="flex gap-3">
        <div className="flex h-[188px] flex-col justify-between pb-px">
          <Bone className="h-3 w-7 rounded" />
          <Bone className="h-3 w-7 rounded" />
          <Bone className="h-3 w-5 rounded" />
        </div>
        <ul aria-hidden="true" className="flex min-w-0 flex-1">
          {BLOCK_LEVELS.map((lit, i) => (
            <li key={i} className="min-w-0 flex-1 px-0.5">
              <div className="flex flex-col items-center">
                <div className="flex h-[188px] w-full max-w-7 flex-col-reverse gap-1">
                  {times(12).map((r) => (
                    <span key={r} className={cx("flex-1 rounded-[3.5px]", r < lit ? "skeleton" : "bg-sand/45")} />
                  ))}
                </div>
                <Bone className={cx("mt-2 h-3 w-6 rounded", i % 2 ? "max-sm:hidden" : "")} />
                {i % 2 === 1 && <span className="mt-2 block h-3 sm:hidden" />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </LoadingBox>
  );
}

export function LatestPaymentsSkeleton({ rows = 5, nested = false }) {
  return (
    <LoadingBox nested={nested}>
      <table className="w-full text-start">
        <thead className="max-sm:hidden">
          <tr>
            {[
              ["w-16", ""],
              ["w-16", "max-md:hidden"],
              ["w-20", "max-md:hidden"],
              ["w-16", ""],
              ["w-16", "max-sm:hidden"],
            ].map(([w, hide], i) => (
              <th key={i} className={cx("pb-3 pe-4 text-start font-normal last:pe-0", hide)}>
                <Bone className={cx("h-4 rounded-md", w)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-t border-line">
          {times(rows).map((i) => (
            <tr key={i}>
              <th className="w-full max-w-0 py-3.5 pe-4 text-start sm:w-[34%]">
                <Bone className={cx("h-4 max-w-full rounded-md", i % 2 ? "w-44" : "w-36")} />
                <Bone className="mt-1.5 h-6 w-24 rounded-full sm:hidden" />
              </th>
              <td className="max-w-0 pe-4 max-md:hidden md:w-[28%]"><Bone className={cx("h-4 max-w-full rounded-md", i % 2 ? "w-32" : "w-40")} /></td>
              <td className="pe-4 max-md:hidden"><Bone className="h-4 w-24 rounded-md" /></td>
              <td className="sm:pe-4"><Bone className="h-4 w-20 rounded-md" /></td>
              <td className="max-sm:hidden"><Bone className="h-6 w-24 rounded-full" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </LoadingBox>
  );
}

const ROLE_BARS = ["82%", "58%", "24%"];

export function OverviewSkeleton({ nested = false }) {
  return (
    <LoadingBox nested={nested} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {times(4).map((i) => (
          <section key={i} className="rounded-3xl bg-paper p-5 ring-1 ring-line">
            <div className="flex items-center justify-between gap-2">
              <Bone className="size-9 rounded-xl" />
              <Bone className="h-5 w-14 rounded-full" />
            </div>
            <Bone className="mt-4 h-4 w-28 rounded-md" />
            <Bone className="mt-2 h-8 w-32 rounded-md" />
            <Bone className="mt-2 h-3 w-24 rounded-md" />
          </section>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Panel className="flex min-w-0 flex-col justify-between">
          <BlockChartSkeleton nested />
          <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
            {times(6).map((i) => (
              <div key={i} className="space-y-1.5">
                <Bone className="h-3.5 w-28 rounded-md" />
                <Bone className="h-5 w-20 rounded-md" />
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="flex min-w-0 flex-col">
          <Bone className="h-5 w-40 rounded-md" />
          <Bone className="mt-1.5 mb-6 h-4 w-56 max-w-full rounded-md" />
          <div className="relative flex min-h-32 flex-1">
            <Bone
              className="absolute inset-0 size-full rounded-none rtl:-scale-x-100"
              style={{ clipPath: "polygon(0% 4%, 15% 4%, 33% 20%, 48% 20%, 66% 35%, 100% 35%, 100% 65%, 66% 65%, 48% 80%, 33% 80%, 15% 96%, 0% 96%)" }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {times(3).map((i) => (
              <div key={i} className="space-y-2 rounded-xl bg-sand/70 px-3 py-2.5">
                <Bone deep className="size-2 rounded-[2px]" />
                <Bone deep className="h-3 w-12 rounded" />
                <Bone deep className="h-6 w-10 rounded-md" />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr]">
        <Panel className="flex min-w-0 flex-col">
          <Bone className="mb-5 h-5 w-24 rounded-md" />
          <div className="flex flex-1 flex-col justify-between">
            <div className="flex min-h-16 flex-1 justify-between gap-[2px] lg:max-h-44">
              {times(40).map((i) => (
                <Bone key={i} className="max-w-1.5 flex-1 rounded-full" />
              ))}
            </div>
            <div className="mt-5 space-y-2.5">
              {times(4).map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Bone className="size-2.5 shrink-0 rounded-full" />
                  <Bone className="h-4 w-24 rounded-md" />
                  <Bone className="ms-auto h-3.5 w-8 rounded-md" />
                  <Bone className="h-4 w-7 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel className="min-w-0 lg:max-xl:order-last lg:max-xl:col-span-2">
          <Bone className="mb-5 h-5 w-32 rounded-md" />
          <div className="divide-y divide-line">
            {times(3).map((i) => (
              <div key={i} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <Bone className="h-4 w-24 rounded-md" />
                  <Bone className="h-4 w-10 rounded-md" />
                </div>
                <Bone className="my-2.5 h-2 w-full rounded-full" />
                <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                  {times(i === 2 ? 3 : 4).map((j) => (
                    <div key={j} className="flex items-center gap-2">
                      <Bone className="size-2.5 rounded-full" />
                      <Bone className="h-3.5 w-16 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="flex min-w-0 flex-col justify-between gap-6">
          <div>
            <Bone className="mb-5 h-5 w-28 rounded-md" />
            <div className="space-y-4">
              {ROLE_BARS.map((width, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between">
                    <Bone className="h-4 w-24 rounded-md" />
                    <Bone className="h-4 w-10 rounded-md" />
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand/70">
                    <Bone deep className="h-full rounded-full" style={{ width }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-5">
            <Bone className="h-4 w-24 rounded-md" />
            <Bone className="h-4 w-14 rounded-md" />
          </div>
        </Panel>
      </div>

      <Panel className="!p-0">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-7">
          <Bone className="h-5 w-36 rounded-md" />
          <Bone className="h-4 w-14 rounded-md" />
        </div>
        <div className="px-5 pb-5 sm:px-7">
          <LatestPaymentsSkeleton nested />
        </div>
      </Panel>
    </LoadingBox>
  );
}

/* ── Admin: Reports ──────────────────────────────────── */

const REPORT_BARS = ["94%", "80%", "68%", "54%", "40%", "28%"];

export function ReportsSkeleton({ type = "trades", columns = 7, nested = false }) {
  return (
    <LoadingBox nested={nested} className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
        <Panel>
          <Bone className="mb-5 h-5 w-44 rounded-md" />
          <div className="space-y-4">
            {REPORT_BARS.map((width, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between gap-3">
                  <Bone className={cx("h-4 rounded-md", i % 2 ? "w-28" : "w-24")} />
                  <Bone className="h-4 w-10 rounded-md" />
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand/70">
                  <Bone deep className="h-full rounded-full" style={{ width }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <Bone className="mb-5 h-5 w-28 rounded-md" />
          <div className="grid gap-5 sm:grid-cols-2">
            {times(4).map((i) => (
              <div key={i} className="space-y-2">
                <Bone className="h-4 w-36 max-w-full rounded-md" />
                <Bone className="h-8 w-24 rounded-md" />
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel className="!p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start">
            <thead>
              <tr className="border-b border-line">
                {times(columns).map((i) => (
                  <th key={i} className="px-4 py-3.5 text-start first:ps-5 last:pe-5 sm:first:ps-7 sm:last:pe-7">
                    <Bone className={cx("h-4 rounded-md", i === 0 ? "w-24" : "w-16")} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {times(6).map((r) => (
                <tr key={r}>
                  {times(columns).map((c) => (
                    <td key={c} className="px-4 py-3.5 first:ps-5 last:pe-5 sm:first:ps-7 sm:last:pe-7">
                      {c === 0 && type === "trades" ? (
                        <Bone className={cx("h-6 rounded-full", r % 2 ? "w-24" : "w-20")} />
                      ) : (
                        <Bone className={cx("h-4 rounded-md", c === 0 ? "w-32" : c >= columns - 2 ? "w-20" : "w-14")} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </LoadingBox>
  );
}

/* ── Admin: Moderation ───────────────────────────────── */

export function VerificationListSkeleton({ count = 4, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7">
          <div className="min-w-0 flex-1 space-y-3">
            <ProviderLineSkeleton />
            <div className="flex flex-wrap gap-2">
              {TRADE_PILLS[i % TRADE_PILLS.length].map((w, j) => (
                <Bone key={j} className={cx("h-6 rounded-full", w)} />
              ))}
            </div>
          </div>
          <Bone className="h-9 w-28 shrink-0 rounded-full" />
        </div>
      )}
    </RowsSkeleton>
  );
}

export function DocsListSkeleton({ count = 2, nested = false }) {
  return (
    <LoadingBox nested={nested}>
      <ul className="divide-y divide-line rounded-2xl bg-paper ring-1 ring-line">
        {times(count).map((i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <Bone className="size-5 shrink-0 rounded" />
            <div className="flex-1 space-y-1.5">
              <Bone className="h-4 w-24 rounded-md" />
              <Bone className="h-3.5 w-28 rounded-md" />
            </div>
            <Bone className="h-9 w-16 shrink-0 rounded-full" />
          </li>
        ))}
      </ul>
    </LoadingBox>
  );
}

export function PapersSkeleton() {
  return (
    <LoadingBox className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1"><ProviderLineSkeleton /></div>
        <Bone className="h-6 w-20 rounded-full" />
      </div>
      <div className="space-y-2">
        <Bone className="h-4 w-full rounded-md" />
        <Bone className="h-4 w-3/4 rounded-md" />
      </div>
      <DocsListSkeleton nested />
      <div className="flex justify-end gap-2">
        <Bone className="h-11 w-24 rounded-full" />
        <Bone className="h-11 w-28 rounded-full" />
      </div>
    </LoadingBox>
  );
}

export function UsersListSkeleton({ count = 5, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-7">
          <Bone className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 basis-52 space-y-1.5">
            <Bone className={cx("h-4 rounded-md", ["w-36", "w-44", "w-32", "w-40", "w-36"][i % 5])} />
            <Bone className="h-3.5 w-48 max-w-full rounded-md" />
            <Bone className="h-3.5 w-40 rounded-md" />
          </div>
          <div className="flex items-center gap-1.5">
            <Bone className="h-6 w-16 rounded-full" />
            <Bone className="h-9 w-20 rounded-full" />
          </div>
        </div>
      )}
    </RowsSkeleton>
  );
}

export function AdminReviewsSkeleton({ count = 3, nested = false }) {
  return (
    <LoadingBox nested={nested} className="space-y-4">
      {times(count).map((i) => (
        <Panel key={i} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Bone className="h-4 w-16 rounded-md" />
            <Bone className="h-6 w-20 rounded-full" />
          </div>
          <div className="space-y-2">
            <Bone className="h-4 w-full rounded-md" />
            <Bone className="h-4 w-2/3 rounded-md" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Bone className="h-4 w-64 max-w-full rounded-md" />
            <Bone className="h-9 w-24 rounded-full" />
          </div>
        </Panel>
      ))}
    </LoadingBox>
  );
}

export function TeamListSkeleton({ count = 3, nested = false }) {
  return (
    <RowsSkeleton count={count} nested={nested}>
      {(i) => (
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-7">
          <Bone className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 basis-52 space-y-1.5">
            <Bone className={cx("h-4 rounded-md", ["w-36", "w-44", "w-32"][i % 3])} />
            <Bone className="h-3.5 w-48 max-w-full rounded-md" />
            <Bone className="h-3.5 w-32 rounded-md" />
          </div>
          <Bone className="h-6 w-24 rounded-full" />
          <Bone className="h-9 w-24 rounded-full" />
          <Bone className="h-9 w-16 rounded-full" />
        </div>
      )}
    </RowsSkeleton>
  );
}

/* ── Route-level Suspense fallbacks ──────────────────── */

export function RouteSkeleton() {
  const { pathname, search } = useLocation();
  const { user } = useAuth();
  const role = user?.role;
  const isClient = role === "client";
  const isProvider = role === "provider";

  if (pathname === "/home") {
    return (
      <LoadingBox className="max-w-4xl space-y-12">
        <PageHeadSkeleton titleWidth="w-48" action={isClient && <Bone className="h-11 w-36 rounded-full" />} />
        <section>
          <Bone className="mb-4 h-6 w-36 rounded-md" />
          <NextStepsSkeleton count={3} nested />
        </section>
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <Bone className="h-6 w-36 rounded-md" />
            <Bone className="h-4 w-16 rounded-md" />
          </div>
          <PostListSkeleton count={2} showStatus={isClient} nested />
        </section>
      </LoadingBox>
    );
  }
  if (pathname === "/posts") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-36" action={isClient && <Bone className="h-11 w-36 rounded-full" />} />
        {isProvider && <SegmentedSkeleton count={2} className="mb-4" />}
        <SearchFilterSkeleton />
        <PostListSkeleton count={4} showStatus={!isProvider} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/posts/new") return <PostFormSkeleton />;
  if (/^\/posts\/[^/]+\/edit$/.test(pathname)) return <PostFormSkeleton editing />;
  if (/^\/posts\/[^/]+\/apply$/.test(pathname) || /^\/applications\/[^/]+\/edit$/.test(pathname)) return <OfferFormSkeleton />;
  if (/^\/posts\/[^/]+$/.test(pathname)) return <PostDetailsSkeleton showOffers={isClient} showPostedBy={!isClient} />;
  if (pathname === "/providers") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-56" intro={<Bone className="h-4 w-80 max-w-full rounded-md" />} />
        <SearchFilterSkeleton />
        <ProvidersListSkeleton count={4} nested />
      </LoadingBox>
    );
  }
  if (/^\/providers\/[^/]+$/.test(pathname)) return <ProviderProfileSkeleton />;
  if (pathname === "/applications") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-36" />
        <SegmentedSkeleton count={5} />
        <OffersListSkeleton count={4} showProvider={!isProvider} nested />
      </LoadingBox>
    );
  }
  if (/^\/applications\/[^/]+$/.test(pathname)) return <OfferDetailsSkeleton />;
  if (pathname === "/invitations") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-40" />
        <SegmentedSkeleton count={4} />
        <InvitationsSkeleton count={3} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/contracts") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-40" />
        <SegmentedSkeleton count={4} />
        <ContractsListSkeleton count={4} nested />
      </LoadingBox>
    );
  }
  if (/^\/contracts\/[^/]+$/.test(pathname)) return <ContractDetailsSkeleton />;
  if (pathname === "/payments") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-40" intro={isProvider && <Bone className="h-4 w-80 max-w-full rounded-md" />} />
        <SegmentedSkeleton count={5} />
        <PaymentsListSkeleton count={4} isProvider={isProvider} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/notifications") {
    return (
      <LoadingBox className="max-w-3xl">
        <PageHeadSkeleton titleWidth="w-44" />
        <SegmentedSkeleton count={2} />
        <NotificationsListSkeleton count={5} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/settings") {
    return (
      <LoadingBox className="max-w-3xl">
        <PageHeadSkeleton titleWidth="w-36" />
        <SegmentedSkeleton count={isProvider ? 4 : 2} className="mb-8" />
        <Panel className="grid gap-5 sm:grid-cols-2">
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton className="sm:col-span-2" />
        </Panel>
        <div className="mt-6 flex justify-end"><Bone className="h-11 w-36 rounded-full" /></div>
      </LoadingBox>
    );
  }
  if (pathname === "/chats" || /^\/chats\/[^/]+$/.test(pathname)) {
    return <ChatsSkeleton hasChat={/^\/chats\/[^/]+$/.test(pathname)} />;
  }
  if (pathname === "/admin") {
    return (
      <LoadingBox>
        <div aria-hidden="true" className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-4">
          <Bone className="me-auto h-8 w-36 rounded-lg sm:h-9" />
          <Bone className="h-9 w-28 rounded-full" />
          <SegmentedSkeleton count={4} className="mb-0" />
          <div className="flex gap-3">
            <Bone className="h-11 w-24 rounded-full" />
            <Bone className="h-11 w-24 rounded-full" />
          </div>
        </div>
        <OverviewSkeleton nested />
      </LoadingBox>
    );
  }
  if (pathname === "/admin/reports") {
    const reportType = new URLSearchParams(search).get("report") === "provider-performance" ? "provider-performance" : "trades";
    return (
      <LoadingBox className="max-w-6xl">
        <PageHeadSkeleton titleWidth="w-36" intro={<Bone className="h-4 w-96 max-w-full rounded-md" />} action={<Bone className="h-11 w-36 rounded-full" />} />
        <div aria-hidden="true" className="mb-6 flex flex-wrap items-end gap-3">
          <SegmentedSkeleton count={2} className="mb-0" />
          <SegmentedSkeleton count={4} className="ms-auto mb-0" />
          <div className="flex gap-2">
            <FieldSkeleton labelWidth="w-12" className="w-40" />
            <FieldSkeleton labelWidth="w-10" className="w-40" />
          </div>
        </div>
        <ReportsSkeleton type={reportType} columns={reportType === "provider-performance" ? 8 : 7} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/admin/verification") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-40" intro={<Bone className="h-4 w-80 max-w-full rounded-md" />} />
        <SegmentedSkeleton count={3} />
        <VerificationListSkeleton count={4} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/admin/users") {
    return (
      <LoadingBox className="max-w-5xl">
        <PageHeadSkeleton titleWidth="w-32" />
        <div aria-hidden="true" className="mb-6 flex flex-wrap gap-3">
          <Bone className="h-[46px] min-w-56 flex-1 rounded-full" />
          <Bone className="h-[46px] w-36 rounded-xl" />
          <Bone className="h-[46px] w-36 rounded-xl" />
        </div>
        <UsersListSkeleton count={5} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/admin/reviews") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-36" intro={<Bone className="h-4 w-80 max-w-full rounded-md" />} />
        <SegmentedSkeleton count={3} />
        <AdminReviewsSkeleton count={3} nested />
      </LoadingBox>
    );
  }
  if (pathname === "/admin/team") {
    return (
      <LoadingBox className="max-w-4xl">
        <PageHeadSkeleton titleWidth="w-40" intro={<Bone className="h-4 w-96 max-w-full rounded-md" />} action={<Bone className="h-11 w-32 rounded-full" />} />
        <TeamListSkeleton count={3} nested />
      </LoadingBox>
    );
  }
  return (
    <LoadingBox className="max-w-4xl">
      <PageHeadSkeleton titleWidth="w-44" />
      <PostListSkeleton count={3} nested />
    </LoadingBox>
  );
}
