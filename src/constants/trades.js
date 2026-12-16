export const TRADE_ENUMS = Object.freeze([
  "PLUMBING",
  "ELECTRICAL",
  "PAINTING",
  "CARPENTRY",
  "TILING",
  "MARBLE_GRANITE",
  "PLASTERING",
  "GYPSUM_BOARD",
  "ALUMETAL",
  "HVAC",
  "FLOORING",
  "GLASS_MIRRORS",
  "IRONWORK",
  "INTERIOR_DESIGN",
  "LANDSCAPING",
  "SMART_HOME",
]);

export const TRADES = [
  { code: "PLUMBING", nameEn: "Plumbing & Sanitary", nameAr: "سباكة وأعمال صحية" },
  { code: "ELECTRICAL", nameEn: "Electrical Works", nameAr: "أعمال كهربائية" },
  { code: "PAINTING", nameEn: "Painting & Decoration", nameAr: "نقاشة ودهانات" },
  { code: "CARPENTRY", nameEn: "Carpentry & Woodwork", nameAr: "نجارة وأبواب" },
  { code: "TILING", nameEn: "Ceramic & Porcelain Tiling", nameAr: "سيراميك وبورسلين" },
  { code: "MARBLE_GRANITE", nameEn: "Marble & Granite", nameAr: "رخام وجرانيت" },
  { code: "PLASTERING", nameEn: "Plastering & Masonry", nameAr: "محارة ومباني" },
  { code: "GYPSUM_BOARD", nameEn: "Gypsum Board & Ceilings", nameAr: "جبس بورد وأسقف معلقة" },
  { code: "ALUMETAL", nameEn: "Alumetal & Windows", nameAr: "ألوميتال ونوافذ" },
  { code: "HVAC", nameEn: "HVAC & Air Conditioning", nameAr: "تكييف وتبريد" },
  { code: "FLOORING", nameEn: "Wood & Vinyl Flooring", nameAr: "أرضيات HDF وباركيه" },
  { code: "GLASS_MIRRORS", nameEn: "Glass & Mirrors", nameAr: "زجاج ومرايا" },
  { code: "IRONWORK", nameEn: "Ironwork & Metal", nameAr: "حدادة وأعمال معدنية" },
  { code: "INTERIOR_DESIGN", nameEn: "Interior Design", nameAr: "تصميم داخلي وديكور" },
  { code: "LANDSCAPING", nameEn: "Landscaping & Gardens", nameAr: "تنسيق حدائق ولاندسكيب" },
  { code: "SMART_HOME", nameEn: "Smart Home Systems", nameAr: "أنظمة المنزل الذكي" },
];

export const TRADE_BY_CODE = Object.fromEntries(TRADES.map((t) => [t.code, t]));

export function getTradeLabel(tradeCode, lang = "ar") {
  if (!tradeCode) return "";
  const key = String(tradeCode).trim().toUpperCase();
  const found = TRADE_BY_CODE[key];
  if (!found) return key;
  return lang === "ar" ? found.nameAr : found.nameEn;
}