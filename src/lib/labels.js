import {
  AirVent, Blinds, Brush, Droplets, Fence, Frame, Grid3x3, Hammer, Layers, PaintRoller,
  PanelTop, Sofa, Sprout, SquareStack, Wifi, Zap,
} from "lucide-react";

// Each trade: English, Arabic, icon and its own paint-chip colour
export const TRADES = {
  PAINTING: ["Painting", "نقاشة ودهانات", PaintRoller, "#eed3c2"],
  PLASTERING: ["Plastering", "محارة", Brush, "#eadfce"],
  TILING: ["Tiling", "سيراميك وبورسلين", Grid3x3, "#d5e2e6"],
  PLUMBING: ["Plumbing", "سباكة", Droplets, "#cfdfe6"],
  ELECTRICAL: ["Electrical", "كهرباء", Zap, "#f5e3b6"],
  CARPENTRY: ["Carpentry", "نجارة", Hammer, "#e6d0b6"],
  FLOORING: ["Flooring", "أرضيات وباركيه", Layers, "#e8d8c6"],
  GYPSUM_BOARD: ["Gypsum board", "جبس بورد", PanelTop, "#ece8e1"],
  MARBLE_GRANITE: ["Marble & granite", "رخام وجرانيت", SquareStack, "#e0dedb"],
  ALUMETAL: ["Alumetal", "ألوميتال", Blinds, "#dde3e0"],
  HVAC: ["Air conditioning", "تكييف", AirVent, "#d9e7e6"],
  GLASS_MIRRORS: ["Glass & mirrors", "زجاج ومرايا", Frame, "#dbe9e4"],
  IRONWORK: ["Ironwork", "حدادة", Fence, "#dcd8d6"],
  INTERIOR_DESIGN: ["Interior design", "تصميم داخلي", Sofa, "#f0d6d1"],
  LANDSCAPING: ["Landscaping", "تنسيق حدائق", Sprout, "#d8e4cf"],
  SMART_HOME: ["Smart home", "منزل ذكي", Wifi, "#dfdcea"],
};
export const tradeLabel = (code, t) => (TRADES[code] ? t(TRADES[code][0], TRADES[code][1]) : code);

// Status: tone, English, Arabic. Some statuses read differently depending on the record.
const STATUS = {
  OPEN: ["sage", "Open for offers", "مفتوح للعروض"],
  ACTIVE: ["sage", "Active", "نشط"],
  APPROVED: ["sage", "Verified", "موثّق"],
  ACCEPTED: ["sage", "Accepted", "مقبول"],
  COMPLETED: ["sage", "Completed", "مكتمل"],
  PUBLISHED: ["sage", "Published", "منشور"],
  PENDING: ["honey", "Pending", "قيد الانتظار"],
  SUBMITTED: ["honey", "Awaiting approval", "بانتظار الاعتماد"],
  UNPAID: ["honey", "Payment due", "بانتظار الدفع"],
  IN_PROGRESS: ["mist", "In progress", "قيد التنفيذ"],
  PENDING_VERIFICATION: ["mist", "Checking receipt", "جارٍ مراجعة الإيصال"],
  REJECTED: ["rose", "Rejected", "مرفوض"],
  DECLINED: ["rose", "Declined", "مرفوض"],
  TERMINATED: ["rose", "Terminated", "منتهٍ"],
  SUSPENDED: ["rose", "Suspended", "موقوف مؤقتًا"],
  BANNED: ["rose", "Banned", "محظور"],
  CANCELLED: ["sand", "Cancelled", "ملغى"],
  WITHDRAWN: ["sand", "Withdrawn", "مسحوب"],
  UNPUBLISHED: ["sand", "Hidden", "مخفي"],
};
const BY_KIND = {
  milestone: { PENDING: ["sand", "Not started", "لم تبدأ"], REJECTED: ["rose", "Changes requested", "مطلوب تعديلات"], COMPLETED: ["sage", "Approved", "معتمدة"] },
  payment: { COMPLETED: ["sage", "Paid", "مدفوع"], REJECTED: ["rose", "Receipt rejected", "الإيصال مرفوض"] },
  docs: { PENDING: ["honey", "Waiting for review", "بانتظار المراجعة"] },
};
export function statusMeta(status, kind, t) {
  const [tone, en, ar] = BY_KIND[kind]?.[status] ?? STATUS[status] ?? ["sand", status, status];
  return { tone, label: t(en, ar) };
}

// property_type is free text in the API; these are the values the form offers
export const PROPERTY_TYPES = {
  Apartment: "شقة",
  Villa: "فيلا",
  Duplex: "دوبلكس",
  Studio: "استوديو",
  Office: "مكتب",
  Commercial: "محل تجاري",
};
export const propertyLabel = (value, t) => t(value, PROPERTY_TYPES[value] ?? value);

export const CITIES = [
  ["Cairo", "القاهرة"], ["Giza", "الجيزة"], ["Alexandria", "الإسكندرية"], ["Qalyubia", "القليوبية"],
  ["Sharqia", "الشرقية"], ["Dakahlia", "الدقهلية"], ["Gharbia", "الغربية"], ["Monufia", "المنوفية"],
  ["Port Said", "بورسعيد"], ["Ismailia", "الإسماعيلية"], ["Suez", "السويس"], ["Red Sea", "البحر الأحمر"],
  ["Fayoum", "الفيوم"], ["Minya", "المنيا"], ["Assiut", "أسيوط"], ["Sohag", "سوهاج"], ["Luxor", "الأقصر"], ["Aswan", "أسوان"],
];
export const cityLabel = (value, t) => t(value, CITIES.find(([en]) => en === value)?.[1] ?? value);

export const providerTypeLabel = (type, t) =>
  type === "contracting_company" ? t("Company", "شركة") : t("Independent", "فني مستقل");
export const roleLabel = (user, t) =>
  ({
    client: t("Client", "عميل"),
    provider: t("Professional", "مقدم خدمة"),
    admin: user?.admin_role === "SUPER_ADMIN" ? t("Super admin", "مدير عام") : t("Moderator", "مشرف"),
  })[user?.role] ?? "";
