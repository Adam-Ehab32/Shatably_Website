export const TRADES = [
  {
    id: "full_finishing",
    code: "FULL_FINISHING",
    nameEn: "Full Finishing",
    nameAr: "تشطيب كامل",
  },
  {
    id: "plumbing",
    code: "PLUMBING",
    nameEn: "Plumbing & Sanitary",
    nameAr: "سباكة وأعمال صحية",
  },
  {
    id: "electricity",
    code: "ELECTRICITY",
    nameEn: "Electrical Works",
    nameAr: "أعمال كهربائية",
  },
  {
    id: "painting",
    code: "PAINTING",
    nameEn: "Painting & Decoration",
    nameAr: "نقاشة ودهانات",
  },
  {
    id: "gypsum_board",
    code: "GYPSUM_BOARD",
    nameEn: "Gypsum Board & Ceilings",
    nameAr: "أسقف معلقة وجبس بورد",
  },
  {
    id: "flooring_tiles",
    code: "FLOORING_TILES",
    nameEn: "Flooring & Tiles",
    nameAr: "سيراميك وبورسلين وأرضيات",
  },
  {
    id: "carpentry",
    code: "CARPENTRY",
    nameEn: "Carpentry & Woodwork",
    nameAr: "نجارة وأبواب",
  },
  {
    id: "aluminum_glass",
    code: "ALUMINUM_GLASS",
    nameEn: "Aluminum & Glass Works",
    nameAr: "ألوميتال وواجهات زجاجية",
  },
  {
    id: "hvac",
    code: "HVAC",
    nameEn: "HVAC & Air Conditioning",
    nameAr: "تكييف وتبريد",
  },
  {
    id: "isolation",
    code: "ISOLATION",
    nameEn: "Waterproofing & Insulation",
    nameAr: "عزل مائي وحراري",
  },
  {
    id: "masonry",
    code: "MASONRY",
    nameEn: "Masonry & Plastering",
    nameAr: "مباني ومحارة",
  },
  {
    id: "decor_interior",
    code: "DECOR_INTERIOR",
    nameEn: "Interior Design & Furnishing",
    nameAr: "تصميم داخلي وديكور",
  },
];

export const TRADE_BY_ID = Object.fromEntries(
  TRADES.map((trade) => [trade.id, trade])
);

export const TRADE_BY_CODE = Object.fromEntries(
  TRADES.map((trade) => [trade.code, trade])
);


export function getTradeLabel(tradeKey, lang = "en") {
  if (!tradeKey) return "";

  const normalizedKey = String(tradeKey).trim();
  const trade =
    TRADE_BY_ID[normalizedKey.toLowerCase()] ||
    TRADE_BY_CODE[normalizedKey.toUpperCase()];

  if (!trade) {
    return normalizedKey;
  }

  return lang === "ar" ? trade.nameAr : trade.nameEn;
}