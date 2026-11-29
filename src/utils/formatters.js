export function formatCurrency(amount, currency = "EGP") {
  return `${Number(amount).toLocaleString("en-US")} ${currency}`;
}

export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
