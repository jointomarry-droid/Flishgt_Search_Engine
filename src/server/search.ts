import type { Offer, SearchRequest, SearchResult } from "@/types/flight";
import { activeProviders } from "@/server/providers";
import { cache } from "@/lib/redis";
import { convertCurrency } from "@/lib/currency";

const CACHE_TTL = 15 * 60; // 15 minutes for popular searches

function cacheKey(query: SearchRequest): string {
  const parts = [
    query.tripType,
    query.origin,
    query.destination,
    query.departDate,
    query.returnDate ?? "",
    query.passengers,
    query.cabinClass,
    query.currency,
    query.flexibleDays ?? 0,
    query.nearbyAirports ? "nearby" : "",
  ];
  return `flight:${parts.join(":")}`;
}

export function applyFilters(offers: Offer[], query: SearchRequest): Offer[] {
  let filtered = offers;

  if (query.stops?.length) {
    filtered = filtered.filter((o) => query.stops!.includes(o.stops));
  }
  if (query.airlines?.length) {
    const allowed = new Set(query.airlines);
    filtered = filtered.filter((o) => o.segments.every((leg) => leg.every((seg) => allowed.has(seg.airline))));
  }
  if (query.maxPrice) {
    filtered = filtered.filter((o) => o.price <= query.maxPrice! * query.passengers);
  }
  if (query.nonStop) {
    filtered = filtered.filter((o) => o.stops === 0);
  }
  return filtered;
}

function dedupe(offers: Offer[]): Offer[] {
  const seen = new Map<string, Offer>();
  for (const offer of offers) {
    const key = `${offer.segments.map((leg) => leg.map((s) => `${s.airline}${s.flightNumber}@${s.departure}`).join("|")).join("_")}:${offer.cabinClass}:${offer.price}`;
    if (!seen.has(key) || (seen.get(key)?.price ?? 0) > offer.price) {
      seen.set(key, offer);
    }
  }
  return Array.from(seen.values());
}

function sortOffers(offers: Offer[]): Offer[] {
  return [...offers].sort((a, b) => {
    // Primary: price, secondary: quality score, tertiary: duration.
    if (a.price !== b.price) return a.price - b.price;
    if (b.score !== a.score) return b.score - a.score;
    return a.totalDurationMinutes - b.totalDurationMinutes;
  });
}

export async function searchFlights(query: SearchRequest): Promise<SearchResult> {
  const started = Date.now();
  const key = cacheKey(query);

  const cachedRaw = await cache.get(key);
  if (cachedRaw) {
    const parsed = JSON.parse(cachedRaw) as SearchResult;
    return { ...parsed, meta: { ...parsed.meta, cached: true, elapsedMs: Date.now() - started } };
  }

  const providers = activeProviders(query.providers);
  const providerResults = await Promise.allSettled(
    providers.map((p) => p.search(query).catch(() => [])),
  );

  const offers: Offer[] = [];
  providerResults.forEach((result, i) => {
    if (result.status === "fulfilled") {
      offers.push(...result.value.map((o) => ({ ...o, provider: providers[i].id })));
    }
  });

  const currencyBase = "USD";
  const filtered = applyFilters(offers, query);
  const deduped = dedupe(filtered);
  const sorted = sortOffers(deduped);

  const prices = sorted.map((o) => o.price);
  const meta = {
    cached: false,
    provider: providers.map((p) => p.id).join(","),
    elapsedMs: Date.now() - started,
    currency: query.currency,
    lowest: prices.length ? Math.min(...prices) : null,
    highest: prices.length ? Math.max(...prices) : null,
    count: sorted.length,
    airports: [query.origin, query.destination],
    airlines: Array.from(new Set(sorted.flatMap((o) => o.segments.flat().map((s) => s.airline)))),
  };

  const result: SearchResult = { query, offers: sorted, meta };

  // Only cache non-trivial results; keep the cache lean.
  if (sorted.length > 0) {
    await cache.set(key, JSON.stringify(result), CACHE_TTL);
  }

  return result;
}

export function convertResultCurrency(
  result: SearchResult,
  targetCurrency: string,
): SearchResult {
  if (result.meta.currency === targetCurrency) return result;
  const factor = convertCurrency(1, result.meta.currency, targetCurrency);
  const offers = result.offers.map((o) => ({
    ...o,
    price: Math.round(o.price * factor),
    currency: targetCurrency,
  }));
  return {
    ...result,
    offers,
    meta: {
      ...result.meta,
      currency: targetCurrency,
      lowest: result.meta.lowest !== null ? Math.round(result.meta.lowest * factor) : null,
      highest: result.meta.highest !== null ? Math.round(result.meta.highest * factor) : null,
    },
  };
}
