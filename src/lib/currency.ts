// Static base exchange rates relative to USD.
// In production these would be refreshed periodically from a rates API
// (e.g. open.er-api.com or the CURRENCY_API of your choice) and cached.

const BASE_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 151.6,
  CNY: 7.24,
  INR: 83.5,
  AUD: 1.53,
  CAD: 1.37,
  SGD: 1.35,
  AED: 3.67,
  BRL: 5.06,
  MXN: 17.1,
  CHF: 0.89,
  KRW: 1360,
  HKD: 7.82,
  THB: 36.4,
};

export function getRate(currency: string): number {
  return BASE_RATES[currency.toUpperCase()] ?? 1;
}

export function convertCurrency(
  amount: number,
  from: string,
  to: string,
): number {
  if (!from || !to || from === to) return amount;
  const fromRate = getRate(from);
  const toRate = getRate(to);
  return (amount / fromRate) * toRate;
}

export function formatPrice(amount: number, currency: string, locale = "en"): string {
  const symbolMap: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CNY: "¥",
    INR: "₹",
    AUD: "A$",
    CAD: "C$",
    SGD: "S$",
    AED: "د.إ",
    BRL: "R$",
    MXN: "MX$",
    CHF: "Fr",
    KRW: "₩",
    HKD: "HK$",
    THB: "฿",
  };
  const symbol = symbolMap[currency.toUpperCase()] ?? `${currency} `;
  const decimals = ["JPY", "KRW"].includes(currency.toUpperCase()) ? 0 : 2;
  return `${symbol}${amount.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function convertAndFormat(
  amount: number,
  from: string,
  to: string,
  locale = "en",
): string {
  return formatPrice(convertCurrency(amount, from, to), to, locale);
}
