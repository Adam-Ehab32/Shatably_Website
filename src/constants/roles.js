export const ROLES = Object.freeze({
  CLIENT: "client",
  PROVIDER: "provider",
  ADMIN: "admin",
});

export const ADMIN_ROLES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN",
  MODERATOR: "MODERATOR",
});

export const PROVIDER_TYPES = Object.freeze({
  WORKER: "worker",
  CONTRACTING_COMPANY: "contracting_company",
});

export function normalizeRole(user) {
  if (!user) return null;
  const raw = String(user.role || "").toLowerCase();
  if (raw === ROLES.CLIENT || raw === ROLES.PROVIDER || raw === ROLES.ADMIN) {
    return raw;
  }
  if (user.admin || user.admin_role) return ROLES.ADMIN;
  if (user.provider) return ROLES.PROVIDER;
  if (user.client) return ROLES.CLIENT;
  return null;
}

export function isSuperAdmin(user) {
  return (
    normalizeRole(user) === ROLES.ADMIN &&
    String(user?.admin_role || user?.admin?.role || "").toUpperCase() === ADMIN_ROLES.SUPER_ADMIN
  );
}

export function getRoleDisplayLabel(user, lang = "ar") {
  const role = normalizeRole(user);
  if (role === ROLES.CLIENT) {
    return lang === "ar" ? "عميل / مالك عقار" : "Client";
  }
  if (role === ROLES.PROVIDER) {
    const pType = user?.provider?.provider_type;
    if (pType === PROVIDER_TYPES.CONTRACTING_COMPANY) {
      return lang === "ar" ? "شركة مقاولات وتشطيبات" : "Contracting Company";
    }
    return lang === "ar" ? "فني / مقاول مستقل" : "Individual Worker";
  }
  if (role === ROLES.ADMIN) {
    return isSuperAdmin(user)
      ? lang === "ar"
        ? "مدير النظام الرئيسي"
        : "Super Admin"
      : lang === "ar"
      ? "مشرف المنصة"
      : "Moderator";
  }
  return lang === "ar" ? "زائر" : "Guest";
}