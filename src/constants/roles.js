export const ROLE_CATEGORIES = {
  CLIENT: "CLIENT",
  PROVIDER: "PROVIDER",
  ADMIN: "ADMIN",
};

export const ROLES = {
  INDIVIDUAL_CLIENT: "INDIVIDUAL_CLIENT",
  ORGANIZATION_CLIENT: "ORGANIZATION_CLIENT",
  CRAFTSMAN: "CRAFTSMAN",
  CONTRACTING_COMPANY: "CONTRACTING_COMPANY",
  TEAM: "TEAM",
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
};

export const SYSTEM_ROLES = [
  {
    role: ROLES.INDIVIDUAL_CLIENT,
    category: ROLE_CATEGORIES.CLIENT,
    labelEn: "Individual Client",
    labelAr: "عميل فردي",
    description: "Home or property owner who posts jobs and hires providers.",
  },
  {
    role: ROLES.ORGANIZATION_CLIENT,
    category: ROLE_CATEGORIES.CLIENT,
    labelEn: "Organization Client",
    labelAr: "عميل مؤسسي / شركة",
    description: "Organization or company requesting work through one representative account.",
  },
  {
    role: ROLES.CRAFTSMAN,
    category: ROLE_CATEGORIES.PROVIDER,
    labelEn: "Independent Worker / Craftsman",
    labelAr: "فني / حرفي مستقل",
    description: "Individual skilled worker with one or more trades.",
  },
  {
    role: ROLES.CONTRACTING_COMPANY,
    category: ROLE_CATEGORIES.PROVIDER,
    labelEn: "Contracting Company",
    labelAr: "شركة مقاولات",
    description: "Company providing services and bidding on client jobs.",
  },
  {
    role: ROLES.TEAM,
    category: ROLE_CATEGORIES.PROVIDER,
    labelEn: "Provider Team",
    labelAr: "فريق عمل",
    description: "Provider specialization led by one worker with joined team members.",
  },
  {
    role: ROLES.SUPER_ADMIN,
    category: ROLE_CATEGORIES.ADMIN,
    labelEn: "Super Admin",
    labelAr: "مدير النظام الرئيسي",
    description: "Administrator managing admin accounts, roles, finance settings, and reports.",
  },
  {
    role: ROLES.ADMIN,
    category: ROLE_CATEGORIES.ADMIN,
    labelEn: "Platform Administrator",
    labelAr: "مسؤول المنصة",
    description: "Administrator handling provider verification, payment approval, and moderation.",
  },
];

export const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
export const CLIENT_ROLES = [ROLES.INDIVIDUAL_CLIENT, ROLES.ORGANIZATION_CLIENT];
export const PROVIDER_ROLES = [
  ROLES.CRAFTSMAN,
  ROLES.CONTRACTING_COMPANY,
  ROLES.TEAM,
];