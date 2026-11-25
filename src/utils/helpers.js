export function formatCurrency(amount, currency = "EGP") {
  return `${amount} ${currency}`;
}

export function calculatePlatformFee(amount, feePercent = 10) {
  const platformFee = (amount * feePercent) / 100;
  const providerFee = amount - platformFee;
  return { platformFee, providerFee };
}
