// Western digits in both languages: prices and phone numbers stay easy to compare
const locale = (lang) => (lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB");

export const money = (value, lang) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  const text = new Intl.NumberFormat("en-US", { maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  return lang === "ar" ? `${text} ج.م` : `EGP ${text}`;
};

export const date = (value, lang, options = { day: "numeric", month: "short", year: "numeric" }) =>
  value ? new Intl.DateTimeFormat(locale(lang), options).format(new Date(value)) : "";

export const time = (value, lang) => date(value, lang, { hour: "numeric", minute: "2-digit", hour12: true });

export function ago(value, lang) {
  const seconds = (new Date(value) - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale(lang), { numeric: "auto" });
  const abs = Math.abs(seconds);
  if (abs < 60) return lang === "ar" ? "الآن" : "just now";
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 86400 * 14) return rtf.format(Math.round(seconds / 86400), "day");
  return date(value, lang);
}

// <input type="date"> value for today + n days, in local time
export const dayInput = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Price bounds the API enforces (EGP), kept here so forms can say so before sending
export const LIMITS = Object.freeze({
  HOURLY_RATE_MIN: 100,
  HOURLY_RATE_MAX: 10_000,
  BUDGET_MIN: 500,
  BUDGET_MAX: 500_000,
  BID_MIN: 500,
  BID_MAX: 500_000,
  MILESTONE_MAX: 500_000,
});

// Egyptian mobiles. People type 010…, the API only takes +2010…
export const PHONE_PATTERN = "(\\+20|0020|20|0)?1[0125][0-9]{8}";
export const cleanPhone = (text) => text.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d+]/g, "");
export const fullPhone = (text) => cleanPhone(text).replace(/^(\+20|0020|20|0)?(?=1\d{9}$)/, "+20");

export const personName = (p) => [p?.fname, p?.lname].filter(Boolean).join(" ");
// Applications and invitations call the company `company_name`, profiles call it `name`
export const providerName = (p) => p?.company_name || (p?.provider_type === "contracting_company" && p?.name) || personName(p);
export const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
