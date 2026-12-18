import { cloneElement, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Eye, EyeOff, ImagePlus, LoaderCircle, Search, Star, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useDebounced } from "@/lib/hooks";
import { errorText } from "@/lib/errors";
import { cleanPhone, initials, PHONE_PATTERN } from "@/lib/format";
import { statusMeta, TRADES, tradeLabel } from "@/lib/labels";

const cx = (...parts) => parts.filter(Boolean).join(" ");

/* ── Actions ─────────────────────────────────────────── */

const BUTTON = {
  primary: "bg-clay text-paper hover:bg-clay-deep",
  soft: "bg-clay-soft text-clay-deep hover:bg-wash",
  quiet: "bg-sand text-ink hover:bg-sand-deep",
  plain: "text-ink-2 hover:bg-sand hover:text-ink",
  danger: "bg-rose-soft text-rose-ink hover:bg-rose-deep",
};
export const buttonClass = (variant, size, className) =>
  cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition duration-300 ease-soft active:scale-[0.97] disabled:opacity-55 disabled:active:scale-100",
    size === "sm" ? "min-h-9 px-4 text-sm" : "min-h-11 px-6",
    BUTTON[variant],
    className
  );

export function Button({ variant = "primary", size, busy, className, children, type = "button", disabled, ...props }) {
  return (
    <button type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={buttonClass(variant, size, className)} {...props}>
      {busy && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
export function ButtonLink({ variant = "primary", size, className, ...props }) {
  return <Link viewTransition className={buttonClass(variant, size, className)} {...props} />;
}
export function IconButton({ label, className, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx("relative grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition duration-300 hover:bg-sand hover:text-ink", className)} {...props}>
      {children}
    </button>
  );
}

/* ── Form fields ─────────────────────────────────────── */

export function Field({ label, hint, error, optional, className, children }) {
  const id = useId();
  const { t } = useLang();
  return (
    <div className={cx("space-y-1.5", className)}>
      <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-medium">
        {label}
        {optional && <span className="text-xs font-normal text-ink-3">{t("optional", "اختياري")}</span>}
      </label>
      {cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined })}
      {(error || hint) && (
        <p id={`${id}-note`} dir={error ? "auto" : undefined} className={cx("text-xs", error ? "text-rose-ink" : "text-ink-3")}>{error || hint}</p>
      )}
    </div>
  );
}
export const Input = ({ label, hint, error, optional, className, ...props }) => (
  <Field {...{ label, hint, error, optional, className }}>{props.type === "password" ? <PasswordControl {...props} /> : <input className="control" {...props} />}</Field>
);
// Every password field gets the show/hide button. It follows the field's own direction, not the page's.
function PasswordControl({ dir = "ltr", ...props }) {
  const { t } = useLang();
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div dir={dir} className="relative">
      <input {...props} type={shown ? "text" : "password"} autoCapitalize="none" spellCheck={false} className="control !pe-12" />
      <IconButton
        label={shown ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور")}
        className="!absolute inset-y-0 end-0.5 my-auto !size-10"
        onMouseDown={(e) => e.preventDefault()} // keep the cursor in the field
        onClick={() => setShown(!shown)}
      >
        <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
// `saved` is the number already on the account: older ones may not fit the format, and shouldn't block other edits
export function PhoneInput({ saved, onChange, ...props }) {
  const { t } = useLang();
  return (
    <Input
      label={t("Mobile number", "رقم الموبايل")}
      type="tel"
      dir="ltr"
      placeholder="01012345678"
      pattern={saved && props.value === saved ? undefined : PHONE_PATTERN}
      title={t("An Egyptian mobile number, like 01012345678", "رقم موبايل مصري، مثل 01012345678")}
      onChange={(e) => onChange({ target: { value: cleanPhone(e.target.value) } })}
      {...props}
    />
  );
}
export const Textarea = ({ label, hint, error, optional, className, rows = 4, ...props }) => (
  <Field {...{ label, hint, error, optional, className }}><textarea className="control resize-y" rows={rows} dir="auto" {...props} /></Field>
);
export const Select = ({ label, hint, error, optional, className, children, ...props }) => (
  <Field {...{ label, hint, error, optional, className }}><select className="control" {...props}>{children}</select></Field>
);

export function Segmented({ label, value, onChange, options, className }) {
  return (
    <div role="group" aria-label={label} className={cx("inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-sand p-1", className)}>
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cx("min-h-9 rounded-full px-4 text-sm font-medium whitespace-nowrap transition duration-300 ease-soft", value === key ? "bg-raised text-ink shadow-sm shadow-shade/10" : "text-ink-2 hover:text-ink")}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value = "", onChange, placeholder, className }) {
  const [text, setText] = useState(value);
  const debounced = useDebounced(text);
  const latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => { if (debounced !== value) latest.current(debounced.trim()); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!value) setText(""); }, [value]);
  return (
    <div className={cx("relative", className)}>
      <Search size={18} className="pointer-events-none absolute inset-y-0 start-4 my-auto text-ink-3" aria-hidden="true" />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="control !rounded-full !ps-11" />
    </div>
  );
}

export function TradePicker({ value, onChange, error }) {
  const { t } = useLang();
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {Object.keys(TRADES).map((code) => {
          const on = value.includes(code);
          const [, , Icon, color] = TRADES[code];
          return (
            <button
              key={code}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((c) => c !== code) : [...value, code])}
              style={on ? { "--tint": color } : undefined}
              className={cx("inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition duration-300 ease-soft active:scale-95", on ? "tint border-transparent font-medium text-ink" : "border-line text-ink-2 hover:border-line-strong hover:text-ink")}
            >
              {on ? <Check size={15} /> : <Icon size={15} strokeWidth={1.6} />}
              {tradeLabel(code, t)}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-xs text-rose-ink" role="alert">{error}</p>}
    </div>
  );
}

const IMAGE_TYPES = "image/jpeg,image/png,image/webp";
export function FileDrop({ files, onChange, max, accept = IMAGE_TYPES, maxMb = 5, label }) {
  const { t } = useLang();
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const add = (list) => {
    const incoming = [...list];
    const ok = incoming.filter((f) => accept.split(",").includes(f.type) && f.size <= maxMb * 1024 * 1024);
    setProblem(
      ok.length < incoming.length
        ? t(`Some files were skipped. Use ${accept.includes("pdf") ? "JPG, PNG, WebP or PDF" : "JPG, PNG or WebP"} up to ${maxMb} MB.`, `تم تجاهل بعض الملفات. استخدم ${accept.includes("pdf") ? "JPG أو PNG أو WebP أو PDF" : "JPG أو PNG أو WebP"} حتى ${maxMb} ميجابايت.`)
        : ""
    );
    onChange([...files, ...ok].slice(0, max));
  };
  return (
    <div className="space-y-3">
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={cx("flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed px-5 py-7 text-center transition duration-300 focus-within:border-clay", over ? "border-clay bg-clay-soft" : "border-line-strong hover:bg-sand/60")}
      >
        <ImagePlus size={22} strokeWidth={1.5} className="text-clay" aria-hidden="true" />
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-ink-3">{t(`Up to ${max} ${max === 1 ? "file" : "files"}, ${maxMb} MB each`, `حتى ${max} ملفات، ${maxMb} ميجابايت للملف`)}</span>
        <input type="file" multiple={max > 1} accept={accept} className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </label>
      {problem && <p className="text-xs text-rose-ink" role="alert">{problem}</p>}
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex max-w-full animate-fade items-center gap-2 rounded-full bg-sand ps-4 pe-1 text-sm">
              <span className="truncate" dir="auto">{file.name}</span>
              <IconButton label={t("Remove file", "إزالة الملف")} className="!size-9" onClick={() => onChange(files.filter((_, j) => j !== i))}><X size={15} /></IconButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Display ─────────────────────────────────────────── */

const TONES = {
  sage: "bg-sage-soft text-sage-ink",
  honey: "bg-honey-soft text-honey-ink",
  rose: "bg-rose-soft text-rose-ink",
  mist: "bg-mist-soft text-mist-ink",
  sand: "bg-sand text-ink-2",
};
export const Tag = ({ tone = "sand", children }) => (
  <span className={cx("inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-500", TONES[tone])}>{children}</span>
);
export function Status({ value, kind }) {
  const { t } = useLang();
  const { tone, label } = statusMeta(value, kind, t);
  return <Tag tone={tone}>{label}</Tag>;
}
export function Trade({ code, count }) {
  const { t } = useLang();
  const color = TRADES[code]?.[3];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[13px] text-ink tint" style={{ "--tint": color }}>
      {tradeLabel(code, t)}{count > 1 && <span className="text-ink-2">×{count}</span>}
    </span>
  );
}
export function Avatar({ name, size = "size-11", seed = name }) {
  const tints = ["#eed3c2", "#d5e2e6", "#d8e4cf", "#f5e3b6", "#e6d0b6", "#dfdcea"];
  const index = [...(seed || "?")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tints.length;
  return <span aria-hidden="true" className={cx("tint grid shrink-0 place-items-center rounded-full font-display text-sm font-medium text-ink", size)} style={{ "--tint": tints[index] }}>{initials(name)}</span>;
}
export function Rating({ value, empty }) {
  const { t } = useLang();
  if (value === null || value === undefined) return <span className="text-sm text-ink-3">{empty ?? t("No reviews yet", "لا توجد تقييمات")}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium">
      <Star size={15} className="fill-[#e0a458] text-[#e0a458]" aria-hidden="true" />
      <span aria-label={t(`${value} out of 5`, `${value} من 5`)}>{Number(value).toFixed(1)}</span>
    </span>
  );
}
export function StarInput({ value, onChange }) {
  const { t } = useLang();
  const [hover, setHover] = useState(0);
  return (
    <div role="radiogroup" aria-label={t("Rating", "التقييم")} className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={t(`${n} stars`, `${n} نجوم`)} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)} className="rounded-full p-1.5 transition duration-200 hover:scale-110">
          <Star size={28} strokeWidth={1.4} className={cx("transition-colors duration-200", n <= (hover || value) ? "fill-[#e0a458] text-[#e0a458]" : "text-line-strong")} />
        </button>
      ))}
    </div>
  );
}

export const Panel = ({ className, as: As = "section", ...props }) => <As className={cx("rounded-3xl bg-paper p-5 ring-1 ring-line sm:p-7", className)} {...props} />;

export function PageHead({ title, intro, action, back }) {
  const { t } = useLang();
  const { isAr } = useLang();
  const Back = isAr ? ArrowRight : ArrowLeft;
  return (
    <header className="mb-8">
      {back && (
        <Link to={back[0]} viewTransition className="mb-4 inline-flex min-h-9 items-center gap-1.5 text-sm text-ink-2 transition-colors hover:text-clay">
          <Back size={16} aria-hidden="true" />{back[1] ?? t("Back", "رجوع")}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-[26px] break-words sm:text-[30px]" dir="auto">{title}</h1>
          {intro && <div className="mt-1.5 text-ink-2">{intro}</div>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="animate-fade rounded-3xl bg-sand/60 px-6 py-14 text-center">
      <h2 className="text-lg">{title}</h2>
      {children && <p className="mx-auto mt-1.5 max-w-md text-ink-2">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export function Notice({ tone = "honey", title, children, action }) {
  return (
    <div className={cx("flex animate-fade flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4", TONES[tone])}>
      <div className="min-w-0 max-w-2xl">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-sm" dir="auto">{children}</div>}
      </div>
      {action}
    </div>
  );
}
export const Bone = ({ className, deep, ...props }) => <div aria-hidden="true" className={cx(deep ? "skeleton-deep" : "skeleton", className)} {...props} />;

export function LoadingBox({ className, nested, children }) {
  const { t } = useLang();
  return (
    <div className={className} role={nested ? undefined : "status"} aria-label={nested ? undefined : t("Loading", "جارٍ التحميل")}>
      {children}
    </div>
  );
}

export function PageHeadSkeleton({ back, intro, action, titleWidth = "w-64 sm:w-80" }) {
  return (
    <header className="mb-8">
      {back && (
        <div className="mb-4 flex min-h-9 items-center">
          <Bone className="h-4 w-20 rounded-full" />
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl flex-1 space-y-2.5">
          <Bone className={cx("h-8 max-w-full rounded-lg sm:h-9", titleWidth)} />
          {intro && <div className="flex flex-wrap items-center gap-3 pt-0.5">{intro}</div>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function FieldSkeleton({ controlClass = "h-[46px]", labelWidth = "w-24", className }) {
  return (
    <div className={cx("space-y-1.5", className)}>
      <Bone className={cx("h-4 rounded-md", labelWidth)} />
      <Bone className={cx("w-full rounded-xl", controlClass)} />
    </div>
  );
}

export function Skeleton({ rows = 4, className = "h-24" }) {
  return <LoadingBox className="space-y-3">{Array.from({ length: rows }, (_, i) => <Bone key={i} className={className} />)}</LoadingBox>;
}

// Loading, failed, empty and ready, handled the same way on every page
export function Loadable({ query, rows, rowClass, skeleton, empty, isEmpty = (d) => d?.items?.length === 0, children }) {
  const { t } = useLang();
  if (query.isPending) return skeleton ?? <Skeleton rows={rows} className={rowClass} />;
  if (query.isError) {
    return (
      <Empty title={query.error.status === 404 ? t("Not found", "غير موجود") : t("Couldn't load this", "تعذّر التحميل")} action={query.error.status !== 404 && <Button variant="quiet" onClick={() => query.refetch()}>{t("Try again", "إعادة المحاولة")}</Button>}>
        {errorText(query.error, t)}
      </Empty>
    );
  }
  if (empty && isEmpty(query.data)) return empty;
  return children(query.data);
}

export function Pager({ meta, onPage }) {
  const { t, isAr } = useLang();
  if (!meta || meta.pages <= 1) return null;
  const Prev = isAr ? ChevronRight : ChevronLeft;
  const Next = isAr ? ChevronLeft : ChevronRight;
  const go = (page) => { onPage(page); window.scrollTo({ top: 0 }); };
  return (
    <nav aria-label={t("Pages", "الصفحات")} className="mt-8 flex items-center justify-center gap-3 text-sm text-ink-2">
      <IconButton label={t("Previous page", "الصفحة السابقة")} disabled={meta.page <= 1} className="disabled:opacity-35" onClick={() => go(meta.page - 1)}><Prev size={20} /></IconButton>
      <span>{t(`Page ${meta.page} of ${meta.pages}`, `صفحة ${meta.page} من ${meta.pages}`)}</span>
      <IconButton label={t("Next page", "الصفحة التالية")} disabled={meta.page >= meta.pages} className="disabled:opacity-35" onClick={() => go(meta.page + 1)}><Next size={20} /></IconButton>
    </nav>
  );
}

export const Facts = ({ items, className }) => (
  <dl className={cx("grid gap-x-8 gap-y-4 sm:grid-cols-2", className)}>
    {items.filter(([, value]) => value).map(([label, value]) => (
      <div key={label} className="min-w-0"><dt className="text-sm text-ink-3">{label}</dt><dd className="font-medium break-words" dir="auto">{value}</dd></div>
    ))}
  </dl>
);

/* ── Dialogs ─────────────────────────────────────────── */

export function Dialog({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  const { t } = useLang();
  useEffect(() => {
    const node = ref.current;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={(e) => e.target === ref.current && onClose()} // React also sends us the close of a dialog inside this one
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className={cx("sheet max-h-[88dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-plaster p-0 text-ink shadow-2xl shadow-shade/20", wide ? "max-w-2xl" : "max-w-lg")}
    >
      <div className="overflow-clip p-6 sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="pt-1.5 text-xl">{title}</h2>
          <IconButton label={t("Close", "إغلاق")} className="-me-2 -mt-1" onClick={onClose}><X size={20} /></IconButton>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}

// confirm = { title, body, action, danger, reason, run(reason) }
export function ConfirmDialog({ confirm, onClose, busy }) {
  const { t } = useLang();
  const [reason, setReason] = useState("");
  const shown = useRef(confirm);
  if (confirm) shown.current = confirm; // keep the text while the dialog fades out
  useEffect(() => { if (confirm) setReason(""); }, [confirm]);
  const c = shown.current;
  return (
    <Dialog open={Boolean(confirm)} onClose={onClose} title={c?.title ?? ""}>
      <form onSubmit={(e) => { e.preventDefault(); c.run(reason.trim() || undefined); }}>
        <p className="text-ink-2">{c?.body}</p>
        {c?.reason && <Textarea className="mt-5" label={c.reason} optional maxLength={500} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
        <div className="mt-7 flex flex-wrap justify-end gap-2">
          <Button variant="plain" onClick={onClose}>{t("Cancel", "إلغاء")}</Button>
          <Button type="submit" variant={c?.danger ? "danger" : "primary"} busy={busy}>{c?.action}</Button>
        </div>
      </form>
    </Dialog>
  );
}
