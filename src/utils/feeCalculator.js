export function calculatePlatformFee(amount, feePercent) {
  const platformFee = (amount * feePercent) / 100;
  const providerFee = amount - platformFee;
  return { platformFee, providerFee };
}
