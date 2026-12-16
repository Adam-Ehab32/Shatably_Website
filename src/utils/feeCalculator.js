export function calculatePlatformFee(amount, rate = 0.05) {
  const base = Math.max(0, Number(amount) || 0);
  const fee = Math.round(base * rate);
  return {
    base,
    fee,
    net: base - fee,
  };
}
