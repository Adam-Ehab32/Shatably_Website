export const USER_STATUSES = Object.freeze({
  ACTIVE: "ACTIVE",
  BANNED: "BANNED",
  SUSPENDED: "SUSPENDED",
});

export const PROVIDER_DOC_STATUSES = Object.freeze({
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
});

export const JOB_POST_STATUSES = Object.freeze({
  OPEN: "OPEN",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  BANNED: "BANNED",
});

export const APPLICATION_STATUSES = Object.freeze({
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  WITHDRAWN: "WITHDRAWN",
});

export const INVITATION_STATUSES = Object.freeze({
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
});

export const CONTRACT_STATUSES = Object.freeze({
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  TERMINATED: "TERMINATED",
});

export const MILESTONE_STATUSES = Object.freeze({
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  SUBMITTED: "SUBMITTED",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
});

export const PAYMENT_STATUSES = Object.freeze({
  UNPAID: "UNPAID",
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
});

export const REVIEW_STATUSES = Object.freeze({
  PUBLISHED: "PUBLISHED",
  UNPUBLISHED: "UNPUBLISHED",
});

export const NOTIFICATION_STATUSES = Object.freeze({
  UNREAD: "UNREAD",
  READ: "READ",
});

export const NOTIFICATION_TYPES = Object.freeze({
  NEW_APPLICATION: "NEW_APPLICATION",
  APPLICATION_STATUS: "APPLICATION_STATUS",
  NEW_INVITATION: "NEW_INVITATION",
  INVITATION_STATUS: "INVITATION_STATUS",
  MILESTONE_STATUS: "MILESTONE_STATUS",
  PAYMENT_STATUS: "PAYMENT_STATUS",
  DOC_STATUS: "DOC_STATUS",
  NEW_REVIEW: "NEW_REVIEW",
  NEW_MESSAGE: "NEW_MESSAGE",
  ACCOUNT_STATUS: "ACCOUNT_STATUS",
  POST_STATUS: "POST_STATUS",
});

// Semantic tone & bilingual labels for Editorial Status Badges
const STATUS_META = {
  ACTIVE: { tone: "sage", en: "Active", ar: "نشط" },
  OPEN: { tone: "sage", en: "Open", ar: "مفتوح للعروض" },
  APPROVED: { tone: "sage", en: "Approved", ar: "معتمد" },
  ACCEPTED: { tone: "sage", en: "Accepted", ar: "مقبول" },
  COMPLETED: { tone: "sage", en: "Completed", ar: "مكتمل" },
  PUBLISHED: { tone: "sage", en: "Published", ar: "منشور" },
  AVAILABLE: { tone: "sage", en: "Available", ar: "متاح للعمل" },

  PENDING: { tone: "bronze", en: "Pending", ar: "قيد الانتظار" },
  IN_PROGRESS: { tone: "bronze", en: "In Progress", ar: "قيد التنفيذ" },
  SUBMITTED: { tone: "bronze", en: "Submitted", ar: "تم التسليم للمراجعة" },
  PENDING_VERIFICATION: { tone: "bronze", en: "Verifying Proof", ar: "قيد مراجعة الإيصال" },
  UNPAID: { tone: "bronze", en: "Unpaid", ar: "بانتظار الدفع" },

  REJECTED: { tone: "terracotta", en: "Rejected", ar: "مرفوض" },
  DECLINED: { tone: "terracotta", en: "Declined", ar: "مرفوض" },
  CANCELLED: { tone: "terracotta", en: "Cancelled", ar: "ملغي" },
  TERMINATED: { tone: "terracotta", en: "Terminated", ar: "منتهي / مفسوخ" },
  SUSPENDED: { tone: "terracotta", en: "Suspended", ar: "موقوف مؤقتاً" },
  BANNED: { tone: "terracotta", en: "Banned", ar: "محظور" },
  BUSY: { tone: "terracotta", en: "Busy", ar: "مشغول حالياً" },
  WITHDRAWN: { tone: "neutral", en: "Withdrawn", ar: "مسحوب" },
  UNPUBLISHED: { tone: "neutral", en: "Unpublished", ar: "غير منشور" },
};

export function getStatusMeta(status, lang = "ar") {
  const key = String(status || "").toUpperCase();
  const entry = STATUS_META[key];
  if (!entry) {
    return { tone: "neutral", label: status || "—" };
  }
  return {
    tone: entry.tone,
    label: lang === "ar" ? entry.ar : entry.en,
  };
}