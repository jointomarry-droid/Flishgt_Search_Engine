import type { Deal } from "@/types/flight";
import { mulberry32, hashCode } from "@/server/providers/types";
import { AIRPORTS, getAirport } from "@/lib/constants";
import { airportDistance } from "@/server/providers/mock";
import { convertCurrency } from "@/lib/currency";

const DEAL_IMAGES: Record<string, string> = {
  "New York": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9",
  London: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad",
  Paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34",
  Tokyo: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
  Dubai: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
  "Singapore": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd",
  Barcelona: "https://images.unsplash.com/photo-1583422409516-2895a77efded",
  Sydney: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9",
  "San Francisco": "https://images.unsplash.com/photo-1501594907352-04cda38ebc29",
  Rome: "https://images.unsplash.com/photo-1552832230-c0197dd311b5",
  Bangkok: "https://images.unsplash.com/photo-1508009603885-50cf7c579365",
  Berlin: "https://images.unsplash.com/photo-1560969184-10fe8719e047",
  "Hong Kong": "https://images.unsplash.com/photo-1536599018102-9f803c140fc1",
  Seoul: "https://images.unsplash.com/photo-1517154421773-0529f29ea451",
  "Los Angeles": "https://images.unsplash.com/photo-1549638441-b787d2e11f14",
};

export function defaultImage(code: string): string {
  const airport = getAirport(code);
  return DEAL_IMAGES[airport?.city ?? ""] ?? "https://images.unsplash.com/photo-1436491865332-7a61a109cc05";
}

export function generateDeals(options?: {
  currency?: string;
  origin?: string;
  limit?: number;
}): Deal[] {
  const origin = options?.origin ?? "JFK";
  const limit = options?.limit ?? 12;
  const currency = options?.currency ?? "USD";
  const rng = mulberry32(hashCode(`${origin}-${new Date().toISOString().slice(0, 10)}`));

  const destinations = AIRPORTS.filter(
    (a) => a.code !== origin && a.country !== getAirport(origin)?.country,
  )
    .sort(() => rng() - 0.5)
    .slice(0, limit);

  const today = new Date();

  return destinations.map((dest, idx) => {
    const distance = airportDistance(origin, dest.code);
    const departDate = new Date(today.getTime() + (7 + Math.floor(rng() * 50)) * 86400000);
    const returnDate = new Date(departDate.getTime() + (2 + Math.floor(rng() * 8)) * 86400000);
    const basePriceUsd = Math.round((distance * 0.045 * (0.75 + rng() * 0.4)) / 5) * 5;
    const price = Math.round(convertCurrency(Math.max(39, basePriceUsd), "USD", currency));
    const airline = ["AA", "DL", "UA", "BA", "EK", "QR", "AF", "LH"][Math.floor(rng() * 8)];

    return {
      id: `deal-${idx}-${hashCode(`${origin}-${dest.code}`).toString(36)}`,
      title: `${getAirport(origin)?.city} to ${dest.city}`,
      origin,
      destination: dest.code,
      price,
      currency,
      departDate: departDate.toISOString().slice(0, 10),
      returnDate: returnDate.toISOString().slice(0, 10),
      airline,
      seatsLeft: 2 + Math.floor(rng() * 8),
      blurb: idx % 3 === 0 ? "Popular route — prices dropping" : null,
      score: Math.round((0.8 - price / (distance * 0.08)) * 100),
      destinations: [{ code: dest.code, city: dest.city, image: defaultImage(dest.code) }],
    };
  }).sort((a, b) => a.price - b.price);
}

export function getRouteDeals(origin: string, destination: string): Deal[] {
  const originAirport = getAirport(origin);
  if (!originAirport) return [];
  return generateDeals({ origin, limit: 6 }).filter(
    (d) => d.destination === destination || Math.random() < 0.3,
  );
}
