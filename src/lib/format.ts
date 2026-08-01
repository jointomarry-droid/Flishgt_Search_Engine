import { getAirport, getAirline } from "@/lib/constants";
import { currencySymbol } from "@/lib/constants";

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function formatDateShort(dateIso: string, locale = "en"): string {
  const date = new Date(dateIso);
  return date.toLocaleDateString(locale === "zh" || locale === "ja" ? locale : "en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

export function formatDateTime(dateIso: string, locale = "en"): string {
  const date = new Date(dateIso);
  return date.toLocaleString(locale === "zh" || locale === "ja" ? locale : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(dateIso: string): string {
  return new Date(dateIso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDayOfWeek(dateIso: string, locale = "en"): string {
  return new Date(dateIso).toLocaleDateString(locale === "zh" || locale === "ja" ? locale : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function airportCity(code: string): string {
  const airport = getAirport(code);
  return airport ? `${airport.city} (${code})` : code;
}

export function airportName(code: string): string {
  const airport = getAirport(code);
  return airport ? airport.name : code;
}

export function airlineName(code: string): string {
  const airline = getAirline(code);
  return airline ? airline.name : code;
}

export function relativeTime(dateIso: string | Date): string {
  const date = typeof dateIso === "string" ? new Date(dateIso) : dateIso;
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  return `${Math.floor(diffSeconds / 86400)}d ago`;
}

export function formatMoney(amount: number, currency: string): string {
  return `${currencySymbol(currency)}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function priceContext(prices: number[], target: number): string {
  if (prices.length < 2) return "";
  const sorted = [...prices].sort((a, b) => a - b);
  const idx = sorted.indexOf(target);
  if (idx === -1) return "";
  const percent = Math.round((idx / (sorted.length - 1)) * 100);
  if (percent <= 15) return "Great price";
  if (percent <= 40) return "Good price";
  if (percent <= 75) return "Typical price";
  return "Above average";
}
