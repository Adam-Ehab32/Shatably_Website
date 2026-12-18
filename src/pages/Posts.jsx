import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, SlidersHorizontal } from "lucide-react";
import { Button, ButtonLink, Empty, Input, Loadable, PageHead, Pager, SearchBox, Segmented, Select } from "@/components/ui";
import { PostListSkeleton, PostRow, Rows } from "@/components/records";
import { api } from "@/lib/api";
import { LIMITS } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { keepWhilePaging, useFilters, usePrefetch, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { CITIES, PROPERTY_TYPES, statusMeta, TRADES, tradeLabel } from "@/lib/labels";

const EXTRA = ["trade", "city", "property_type", "minBudget", "maxBudget", "status"];

export default function Posts() {
  const { user } = useAuth();
  const { t } = useLang();
  const { filters, setFilter, clear } = useFilters();
  const { view, ...params } = filters;
  const [showFilters, setShowFilters] = useState(EXTRA.some((k) => filters[k]));
  const isClient = user.role === "client";
  const isProvider = user.role === "provider";
  const recommended = isProvider && view === "matched";
  const filtering = filters.q || EXTRA.some((k) => filters[k]);

  const postsKey = ["posts", recommended ? "recommended" : params];
  const posts = useQuery({
    queryKey: postsKey,
    queryFn: () => (recommended ? api.posts.recommended() : api.posts.list({ ...params, limit: 12 })),
    placeholderData: keepWhilePaging(postsKey),
  });
  // Professionals have two views of the jobs: load both, so flipping between them is instant
  const { page: _page, ...allJobs } = params;
  usePrefetch(isProvider ? [
    { queryKey: ["posts", "recommended"], queryFn: () => api.posts.recommended() },
    { queryKey: ["posts", allJobs], queryFn: () => api.posts.list({ ...allJobs, limit: 12 }) },
  ] : []);
  const title = isClient ? t("My jobs", "مشاريعي") : isProvider ? t("Find jobs", "ابحث عن مشاريع") : t("Jobs", "المشاريع");
  useTitle(title);

  return (
    <div className="max-w-4xl">
      <PageHead title={title} action={isClient && <ButtonLink to="/posts/new"><Plus size={18} />{t("Post a job", "أضف مشروعًا")}</ButtonLink>} />

      <div className="mb-6 space-y-4">
        {isProvider && (
          <Segmented
            label={t("Show", "عرض")}
            value={view ?? "all"}
            onChange={(v) => setFilter("view", v === "all" ? "" : v)}
            options={[["all", t("All open jobs", "كل المشاريع المفتوحة")], ["matched", t("Matched to you", "مناسبة لك")]]}
          />
        )}
        {!recommended && (
          <div className="flex flex-wrap gap-3">
            <SearchBox className="min-w-56 flex-1" value={filters.q} onChange={(v) => setFilter("q", v)} placeholder={t("Search jobs", "ابحث في المشاريع")} />
            <Button variant={showFilters ? "soft" : "quiet"} aria-expanded={showFilters} onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal size={17} />{t("Filters", "تصفية")}
            </Button>
          </div>
        )}
        {showFilters && !recommended && (
          <div className="grid animate-rise gap-4 rounded-3xl bg-sand/60 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <Select label={t("Trade", "التخصص")} value={filters.trade ?? ""} onChange={(e) => setFilter("trade", e.target.value)}>
              <option value="">{t("Any trade", "كل التخصصات")}</option>
              {Object.keys(TRADES).map((code) => <option key={code} value={code}>{tradeLabel(code, t)}</option>)}
            </Select>
            <Select label={t("City", "المحافظة")} value={filters.city ?? ""} onChange={(e) => setFilter("city", e.target.value)}>
              <option value="">{t("Anywhere", "كل المحافظات")}</option>
              {CITIES.map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
            </Select>
            <Select label={t("Property", "نوع العقار")} value={filters.property_type ?? ""} onChange={(e) => setFilter("property_type", e.target.value)}>
              <option value="">{t("Any property", "كل الأنواع")}</option>
              {Object.entries(PROPERTY_TYPES).map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
            </Select>
            <Input label={t("Budget from", "الميزانية من")} type="number" min="0" max={LIMITS.BUDGET_MAX} defaultValue={filters.minBudget} onBlur={(e) => setFilter("minBudget", e.target.value)} />
            <Input label={t("Budget to", "الميزانية إلى")} type="number" min={filters.minBudget || 1} max={LIMITS.BUDGET_MAX} defaultValue={filters.maxBudget} onBlur={(e) => setFilter("maxBudget", e.target.value)} />
            <Select label={t("Sort by", "الترتيب")} value={filters.sort ?? ""} onChange={(e) => setFilter("sort", e.target.value)}>
              <option value="">{t("Newest", "الأحدث")}</option>
              <option value="budget_high">{t("Highest budget", "الأعلى ميزانية")}</option>
              <option value="budget_low">{t("Lowest budget", "الأقل ميزانية")}</option>
            </Select>
            {user.role === "admin" && (
              <Select label={t("Status", "الحالة")} value={filters.status ?? ""} onChange={(e) => setFilter("status", e.target.value)}>
                <option value="">{t("Any status", "كل الحالات")}</option>
                {["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED", "BANNED"].map((s) => <option key={s} value={s}>{statusMeta(s, "post", t).label}</option>)}
              </Select>
            )}
          </div>
        )}
      </div>

      <Loadable
        query={posts}
        skeleton={<PostListSkeleton count={4} showStatus={!isProvider} />}
        empty={
          filtering ? (
            <Empty title={t("No jobs match", "لا توجد مشاريع مطابقة")} action={<Button variant="quiet" onClick={clear}>{t("Clear filters", "مسح التصفية")}</Button>}>{t("Try fewer filters.", "جرّب تقليل خيارات التصفية.")}</Empty>
          ) : isClient ? (
            <Empty title={t("You haven't posted a job yet", "لم تضف أي مشروع بعد")} action={<ButtonLink to="/posts/new">{t("Post a job", "أضف مشروعًا")}</ButtonLink>}>{t("Describe the work and professionals will send you offers.", "اكتب المطلوب وسيرسل إليك مقدمو الخدمة عروضهم.")}</Empty>
          ) : (
            <Empty title={t("No jobs here right now", "لا توجد مشاريع حاليًا")}>{t("Check back soon.", "عُد لاحقًا.")}</Empty>
          )
        }
      >
        {(data) => (
          <div className={`transition-opacity duration-300 ${posts.isPlaceholderData ? "opacity-50" : ""}`}>
            <Rows>{data.items.map((post) => <PostRow key={post.post_id} post={post} showStatus={!isProvider} />)}</Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </div>
        )}
      </Loadable>
    </div>
  );
}
