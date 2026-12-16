export function formatCurrency(amount, currency = "EGP", locale = "en-US") {
  const numeric = Number(amount) || 0;
  return `${numeric.toLocaleString(locale)} ${currency}`;
}

export function formatRoleLabel(role = "") {
  return String(role).replaceAll("_", " ");
}

export function formatDate(value, locale = "en-US") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
