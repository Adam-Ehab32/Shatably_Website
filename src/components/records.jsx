// How jobs, people, offers and stage plans look wherever they appear
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import { ago, date, money, personName, providerName } from "@/lib/format";
import { useAction } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { cityLabel, propertyLabel, providerTypeLabel } from "@/lib/labels";
import { Avatar, Button, Rating, Status, Trade } from "./ui";

export const Rows = ({ children, className = "" }) => (
  <ul className={`stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper ring-1 ring-line ${className}`}>{children}</ul>
);

export function RowLink({ to, children }) {
  return (
    <li>
      <Link to={to} viewTransition className="block px-5 py-5 transition-colors duration-300 hover:bg-sand/50 focus-visible:-outline-offset-2 sm:px-7">
        {children}
      </Link>
    </li>
  );
}

export function PostRow({ post, showStatus }) {
  const { t, lang } = useLang();
  return (
    <RowLink to={`/posts/${post.post_id}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
        <h3 className="text-[17px]" dir="auto">{post.title}</h3>
        <span className="font-medium">
          {money(post.budget, lang) ?? <span className="font-normal text-ink-3">{t("Open budget", "ميزانية مفتوحة")}</span>}
        </span>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
        <span className="inline-flex items-center gap-1.5"><MapPin size={15} strokeWidth={1.6} aria-hidden="true" /><bdi>{post.location}</bdi></span>
        <span>{propertyLabel(post.property_type, t)}{post.property_space && <>{t(", ", "، ")}<bdi>{post.property_space}</bdi></>}</span>
        <span className="text-ink-3">{ago(post.created_at, lang)}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {showStatus && <Status value={post.status} />}
        {post.trades.map((trade) => <Trade key={trade.type} code={trade.type} count={trade.count} />)}
      </div>
    </RowLink>
  );
}

export function ProviderLine({ provider, size }) {
  const { t } = useLang();
  const name = providerName(provider);
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar name={name} seed={provider.u_id} size={size} />
      <span className="min-w-0">
        <span className="block truncate font-medium" dir="auto">{name || t("Provider", "مقدم خدمة")}</span>
        <span className="flex flex-wrap items-center gap-x-3 text-sm text-ink-2">
          <span>{providerTypeLabel(provider.provider_type, t)}{provider.city && <>{t(", ", "، ")}{cityLabel(provider.city, t)}</>}</span>
          <Rating value={provider.avg_rating} empty="" />
        </span>
      </span>
    </span>
  );
}

export function StagePlan({ milestones }) {
  const { t, lang } = useLang();
  return (
    <ol className="space-y-4">
      {milestones.map((m, i) => (
        <li key={m.m_id ?? i} className="flex gap-4">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-clay-soft text-[13px] font-medium text-clay-deep">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap justify-between gap-x-4">
              <span className="font-medium" dir="auto">{m.title}</span>
              <span>{money(m.amount, lang)}</span>
            </div>
            {m.description && <p className="text-sm whitespace-pre-line text-ink-2" dir="auto">{m.description}</p>}
            <p className="text-sm text-ink-3">{t("Due", "تسليم")} {date(m.due_date, lang)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function OfferFacts({ offer }) {
  const { t, lang } = useLang();
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
      <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} strokeWidth={1.6} aria-hidden="true" />{t("Starts", "يبدأ")} {date(offer.start_date, lang)}</span>
      <span className="inline-flex items-center gap-1.5"><Clock size={15} strokeWidth={1.6} aria-hidden="true" /><bdi>{offer.duration}</bdi></span>
    </p>
  );
}

// Opens (or reopens) the conversation with someone. body is { provider_id } or { client_id }.
export function MessageButton({ body, variant = "quiet", size }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const open = useAction(() => api.chats.open(body), {
    onSuccess: (chat) => navigate(`/chats/${chat.chat_id}`, { viewTransition: true }),
  });
  return <Button variant={variant} size={size} busy={open.isPending} onClick={() => open.mutate()}>{t("Message", "مراسلة")}</Button>;
}

export const clientName = (client) => personName(client);
