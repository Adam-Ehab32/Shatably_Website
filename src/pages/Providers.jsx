import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Plus, SlidersHorizontal } from "lucide-react";
import { Avatar, Button, ButtonLink, ConfirmDialog, Dialog, Empty, Facts, FileDrop, Input, Loadable, PageHead, Pager, Panel, Rating, SearchBox, Select, Status, Textarea, Trade } from "@/components/ui";
import { PhotoDeck } from "@/components/photos";
import { MessageButton, RowLink, Rows } from "@/components/records";
import { PortfolioSkeleton, ProjectFormSkeleton, ProviderProfileSkeleton, ProvidersListSkeleton, ReviewsSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, LIMITS, money, personName, providerName } from "@/lib/format";
import { keepWhilePaging, useAction, useFilters, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { CITIES, cityLabel, providerTypeLabel, TRADES, tradeLabel } from "@/lib/labels";

const EXTRA = ["trade", "city", "type", "minRating", "maxHourlyRate"];

export function Providers() {
  const { t, lang } = useLang();
  const { filters, setFilter, clear } = useFilters();
  const [showFilters, setShowFilters] = useState(EXTRA.some((k) => filters[k]));
  const query = useQuery({ queryKey: ["providers", filters], queryFn: () => api.providers.list({ sort: "rating", ...filters, limit: 12 }), placeholderData: keepWhilePaging(["providers", filters]) });
  useTitle(t("Find pros", "مقدمو الخدمة"));
  return (
    <div className="max-w-4xl">
      <PageHead title={t("Find a professional", "ابحث عن مقدم خدمة")} intro={t("Everyone here has had their papers checked by our team.", "راجع فريقنا أوراق كل من يظهر هنا.")} />
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          <SearchBox className="min-w-56 flex-1" value={filters.q} onChange={(v) => setFilter("q", v)} placeholder={t("Search by name", "ابحث بالاسم")} />
          <Button variant={showFilters ? "soft" : "quiet"} aria-expanded={showFilters} onClick={() => setShowFilters((v) => !v)}><SlidersHorizontal size={17} />{t("Filters", "تصفية")}</Button>
        </div>
        {showFilters && (
          <div className="grid animate-rise gap-4 rounded-3xl bg-sand/60 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <Select label={t("Trade", "التخصص")} value={filters.trade ?? ""} onChange={(e) => setFilter("trade", e.target.value)}>
              <option value="">{t("Any trade", "كل التخصصات")}</option>
              {Object.keys(TRADES).map((code) => <option key={code} value={code}>{tradeLabel(code, t)}</option>)}
            </Select>
            <Select label={t("City", "المحافظة")} value={filters.city ?? ""} onChange={(e) => setFilter("city", e.target.value)}>
              <option value="">{t("Anywhere", "كل المحافظات")}</option>
              {CITIES.map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
            </Select>
            <Select label={t("Type", "النوع")} value={filters.type ?? ""} onChange={(e) => setFilter("type", e.target.value)}>
              <option value="">{t("Anyone", "الكل")}</option>
              <option value="worker">{t("Independent", "فني مستقل")}</option>
              <option value="contracting_company">{t("Company", "شركة")}</option>
            </Select>
            <Select label={t("Rating", "التقييم")} value={filters.minRating ?? ""} onChange={(e) => setFilter("minRating", e.target.value)}>
              <option value="">{t("Any rating", "أي تقييم")}</option>
              {[3, 4, 4.5].map((n) => <option key={n} value={n}>{t(`${n} and up`, `${n} فأعلى`)}</option>)}
            </Select>
            <Input label={t("Hourly rate up to", "سعر الساعة حتى")} type="number" min="1" max={LIMITS.HOURLY_RATE_MAX} defaultValue={filters.maxHourlyRate} onBlur={(e) => setFilter("maxHourlyRate", e.target.value)} />
            <Select label={t("Sort by", "الترتيب")} value={filters.sort ?? "rating"} onChange={(e) => setFilter("sort", e.target.value)}>
              <option value="rating">{t("Best rated", "الأعلى تقييمًا")}</option>
              <option value="hourly_rate">{t("Lowest hourly rate", "الأقل سعرًا للساعة")}</option>
              <option value="newest">{t("Newest", "الأحدث")}</option>
            </Select>
          </div>
        )}
      </div>
      <Loadable query={query} skeleton={<ProvidersListSkeleton />} empty={<Empty title={t("No one matches", "لا توجد نتائج")} action={<Button variant="quiet" onClick={clear}>{t("Clear filters", "مسح التصفية")}</Button>}>{t("Try another trade or city.", "جرّب تخصصًا أو محافظة أخرى.")}</Empty>}>
        {(data) => (
          <div className={`transition-opacity duration-300 ${query.isPlaceholderData ? "opacity-50" : ""}`}>
            <Rows>
              {data.items.map((p) => (
                <RowLink key={p.u_id} to={`/providers/${p.u_id}`}>
                  <div className="flex gap-4">
                    <Avatar name={providerName(p)} seed={p.u_id} size="size-14" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <h2 className="text-[17px]" dir="auto">{providerName(p)}</h2>
                        {p.hourly_rate && <span className="text-sm">{money(p.hourly_rate, lang)} <span className="text-ink-3">/ {t("hour", "ساعة")}</span></span>}
                      </div>
                      <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink-2">{providerTypeLabel(p.provider_type, t)}{t(", ", "، ")}{cityLabel(p.city, t)}<Rating value={p.avg_rating} /></p>
                      <p className="mt-2 line-clamp-2 text-ink-2" dir="auto">{p.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">{p.trades.map((code) => <Trade key={code} code={code} />)}</div>
                    </div>
                  </div>
                </RowLink>
              ))}
            </Rows>
            <Pager meta={data.meta} onPage={(p) => setFilter("page", String(p))} />
          </div>
        )}
      </Loadable>
    </div>
  );
}

export function ProviderProfile() {
  const { providerId } = useParams();
  const { t, lang } = useLang();
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["providers", providerId], queryFn: () => api.providers.get(providerId) });
  return (
    <Loadable query={query} skeleton={<ProviderProfileSkeleton />}>
      {({ provider: p, portfolioCount, permissions }) => (
        <div className="max-w-4xl space-y-10">
          <header className="flex flex-wrap items-center gap-5">
            <Avatar name={providerName(p)} seed={p.u_id} size="size-20 !text-2xl" />
            <div className="min-w-0 flex-1 basis-44">
              <h1 className="flex flex-wrap items-center gap-2 text-[26px] sm:text-[30px]" dir="auto">
                {providerName(p)}
                {p.doc_status === "APPROVED" && <BadgeCheck size={22} className="text-[#6c9478]" aria-label={t("Verified", "موثّق")} />}
              </h1>
              <p className="flex flex-wrap items-center gap-x-4 text-ink-2">
                <span>{providerTypeLabel(p.provider_type, t)}{t(", ", "، ")}{cityLabel(p.city, t)}</span>
                <Rating value={p.avg_rating} />
                {p.doc_status !== "APPROVED" && <Status value={p.doc_status} kind="docs" />}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {permissions.canEdit && <ButtonLink to="/settings?tab=work" variant="quiet">{t("Edit profile", "تعديل الملف")}</ButtonLink>}
              {permissions.canChat && user.role === "client" && <MessageButton variant="primary" body={{ provider_id: p.u_id }} />}
              {permissions.canViewDocs && <ButtonLink to={`/admin/verification?open=${p.u_id}`} variant="quiet">{t("Review papers", "مراجعة الأوراق")}</ButtonLink>}
            </div>
          </header>

          <Panel className="space-y-6">
            <p className="whitespace-pre-line" dir="auto">{p.description}</p>
            <div className="flex flex-wrap gap-2">{p.trades.map((code) => <Trade key={code} code={code} />)}</div>
            <Facts className="border-t border-line pt-6" items={[
              [t("Hourly rate", "سعر الساعة"), p.hourly_rate && money(p.hourly_rate, lang)],
              [t("Availability", "مواعيد العمل"), p.availability],
              [t("Experience", "الخبرة"), p.experience],
              [t("Represented by", "ممثل الشركة"), p.provider_type === "contracting_company" && [personName(p), p.rep_title].filter(Boolean).join(", ")],
              [t("Founded", "تأسست"), date(p.found_at, lang)],
              [t("Phone", "الهاتف"), p.phone_num && <a href={`tel:${p.phone_num}`} dir="ltr" className="text-clay hover:underline">{p.phone_num}</a>],
              [t("Email", "البريد"), p.email && <a href={`mailto:${p.email}`} dir="ltr" className="text-clay hover:underline">{p.email}</a>],
              [t("Joined", "انضم في"), date(p.created_at, lang, { month: "long", year: "numeric" })],
            ]} />
          </Panel>

          <Portfolio providerId={providerId} count={portfolioCount} canEdit={permissions.canEdit} />
          <Reviews providerId={providerId} />
        </div>
      )}
    </Loadable>
  );
}

function Portfolio({ providerId, count, canEdit }) {
  const { t } = useLang();
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // null, "new" or an item
  const [confirm, setConfirm] = useState(null);
  const query = useQuery({ queryKey: ["portfolio", providerId], queryFn: () => api.providers.portfolio(providerId), enabled: count > 0 });
  const remove = useAction((pid) => api.providers.deletePortfolio(pid), { success: t("Project removed", "تم حذف العمل"), onSuccess: () => { setConfirm(null); setViewing(null); } });
  const photosOf = (item) => item.images.map((img, i) => ({ ...img, alt: t(`${item.title}, photo ${i + 1}`, `${item.title}، صورة ${i + 1}`) }));
  if (!count && !canEdit) return null;

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl">{t("Finished work", "أعمال منفذة")}</h2>
        {canEdit && <Button size="sm" variant="soft" onClick={() => setEditing("new")}><Plus size={16} />{t("Add project", "أضف عملًا")}</Button>}
      </div>
      {count === 0 ? (
        <Empty title={t("Show what you've finished", "اعرض ما أنجزته")}>{t("Each completed contract can become a project here, with photos.", "كل عقد مكتمل يمكن أن يصبح عملًا هنا مع الصور.")}</Empty>
      ) : (
        <Loadable query={query} skeleton={<PortfolioSkeleton count={count} />}>
          {(items) => (
            <ul className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li key={item.pid} className="relative flex flex-col justify-end has-data-moving:z-10">
                  {item.images.length ? <PhotoDeck photos={photosOf(item)} /> : <div className="aspect-[4/3] rounded-3xl bg-sand-deep" />}
                  <button type="button" onClick={() => setViewing(item)} className="mt-3 w-full text-start transition-colors duration-300 hover:text-clay">
                    <span className="block font-medium" dir="auto">{item.title}</span>
                    <span className="text-sm text-ink-3">{t("See details", "عرض التفاصيل")}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Loadable>
      )}

      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.title ?? ""} wide>
        {viewing?.description && <p className="mb-5 whitespace-pre-line text-ink-2" dir="auto">{viewing.description}</p>}
        {viewing && <PhotoDeck photos={photosOf(viewing)} />}
        {canEdit && (
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="plain" onClick={() => setConfirm({ title: t("Remove this project?", "حذف هذا العمل؟"), body: t("Its photos are deleted too.", "سيتم حذف صوره أيضًا."), action: t("Remove project", "حذف العمل"), danger: true, run: () => remove.mutate(viewing.pid) })}>{t("Remove", "حذف")}</Button>
            <Button variant="quiet" onClick={() => { setEditing(viewing); setViewing(null); }}>{t("Edit", "تعديل")}</Button>
          </div>
        )}
      </Dialog>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} busy={remove.isPending} />
      {canEdit && (
        <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? t("Add a project", "أضف عملًا") : t("Edit project", "تعديل العمل")}>
          <ProjectForm item={editing === "new" ? null : editing} taken={(query.data ?? []).map((i) => i.contract_id)} onDone={() => setEditing(null)} />
        </Dialog>
      )}
    </section>
  );
}

function ProjectForm({ item, taken, onDone }) {
  const { t } = useLang();
  const contracts = useQuery({ queryKey: ["contracts", { status: "COMPLETED", limit: 100 }], queryFn: () => api.contracts.list({ status: "COMPLETED", limit: 100 }), enabled: !item });
  const free = (contracts.data?.items ?? []).filter((c) => !taken.includes(c.c_id));
  const [contractId, setContractId] = useState("");
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [kept, setKept] = useState(item?.images ?? []);
  const [files, setFiles] = useState([]);
  const save = useAction(
    async () => {
      if (!item) return api.providers.addPortfolio({ contract_id: contractId || free[0].c_id, title, description }, files);
      await api.providers.updatePortfolio(item.pid, { title, description });
      for (const img of item.images.filter((i) => !kept.includes(i))) await api.providers.deletePortfolioImage(item.pid, img.id);
      if (files.length) await api.providers.addPortfolioImages(item.pid, files);
    },
    { success: t("Project saved", "تم حفظ العمل"), onSuccess: onDone }
  );
  if (!item && contracts.isPending) return <ProjectFormSkeleton />;
  if (!item && free.length === 0) return <p className="text-ink-2">{t("Projects come from completed contracts, and you don't have one waiting to be added.", "تُضاف الأعمال من العقود المكتملة، ولا يوجد عقد متاح للإضافة حاليًا.")}</p>;
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      {!item && <Select label={t("Contract", "العقد")} value={contractId || free[0].c_id} onChange={(e) => setContractId(e.target.value)}>{free.map((c) => <option key={c.c_id} value={c.c_id}>{c.post.title}</option>)}</Select>}
      <Input label={t("Title", "العنوان")} required maxLength={150} dir="auto" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea label={t("Description", "الوصف")} optional rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
      {kept.length > 0 && (
        <ul className="grid grid-cols-3 gap-2">
          {kept.map((img) => (
            <li key={img.id} className="relative overflow-hidden rounded-xl"><img src={img.url} alt="" className="aspect-square w-full object-cover" />
              <button type="button" onClick={() => setKept((k) => k.filter((i) => i !== img))} className="absolute inset-x-1 bottom-1 rounded-full bg-paper/95 py-1 text-xs transition hover:bg-rose-soft">{t("Remove", "حذف")}</button>
            </li>
          ))}
        </ul>
      )}
      {kept.length < 10 && <FileDrop files={files} onChange={setFiles} max={10 - kept.length} label={t("Add photos", "أضف صورًا")} />}
      <div className="flex justify-end"><Button type="submit" busy={save.isPending}>{t("Save project", "حفظ العمل")}</Button></div>
    </form>
  );
}

function Reviews({ providerId }) {
  const { t, lang } = useLang();
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["reviews", { providerId, page }], queryFn: () => api.reviews.list({ providerId, page, limit: 6 }), placeholderData: keepWhilePaging(["reviews", { providerId, page }]) });
  return (
    <section>
      <h2 className="mb-4 text-xl">{t("Reviews", "التقييمات")}</h2>
      <Loadable query={query} skeleton={<ReviewsSkeleton />} empty={<p className="text-ink-2">{t("No reviews yet.", "لا توجد تقييمات بعد.")}</p>}>
        {(data) => (
          <>
            <ul className="stagger grid gap-4 sm:grid-cols-2">
              {data.items.map((r) => (
                <Panel as="li" key={r.r_id} className="!p-6">
                  <Rating value={r.rating} />
                  {r.comment && <p className="mt-2" dir="auto">{r.comment}</p>}
                  <p className="mt-3 text-sm text-ink-3"><bdi>{r.author.name}</bdi>{t(", ", "، ")}{date(r.created_at, lang)}</p>
                </Panel>
              ))}
            </ul>
            <Pager meta={data.meta} onPage={setPage} />
          </>
        )}
      </Loadable>
    </section>
  );
}
