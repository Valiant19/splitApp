export function formatMoney(money) {
  return Math.abs(money).toFixed(2);
}

export function convertPaiseToRupee(paise) {
  const value = Number(paise);
  if (!Number.isFinite(value)) return 0;
  return Number((value / 100).toFixed(2));
}
