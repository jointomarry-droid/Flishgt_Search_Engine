import { AIRPORTS } from "@/lib/constants";
import type { Airport } from "@/types/flight";

export interface AirportResult extends Airport {
  display: string;
  sublabel: string;
}

export function searchAirports(query: string, limit = 10): AirportResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const startsWith: AirportResult[] = [];
  const contains: AirportResult[] = [];

  for (const airport of AIRPORTS) {
    const code = airport.code.toLowerCase();
    const city = airport.city.toLowerCase();
    const name = airport.name.toLowerCase();
    const country = airport.country.toLowerCase();

    if (code.startsWith(q) || city.startsWith(q)) {
      startsWith.push({
        ...airport,
        display: `${airport.city} (${airport.code})`,
        sublabel: `${airport.name}, ${airport.country}`,
      });
    } else if (name.includes(q) || city.includes(q) || country.includes(q)) {
      contains.push({
        ...airport,
        display: `${airport.city} (${airport.code})`,
        sublabel: `${airport.name}, ${airport.country}`,
      });
    }
  }

  return [...startsWith, ...contains].slice(0, limit);
}

export function getAirportByCode(code: string): AirportResult | undefined {
  const airport = AIRPORTS.find((a) => a.code === code.toUpperCase());
  if (!airport) return undefined;
  return {
    ...airport,
    display: `${airport.city} (${airport.code})`,
    sublabel: `${airport.name}, ${airport.country}`,
  };
}
