export function formatCurrency(amount, currency = "EGP", locale = "en-US") {
  const numeric = Number(amount) || 0;
  return `${numeric.toLocaleString(locale)} ${currency}`;
}

export function formatRoleLabel(role = "") {
  return String(role).replaceAll("_", " ");
}
