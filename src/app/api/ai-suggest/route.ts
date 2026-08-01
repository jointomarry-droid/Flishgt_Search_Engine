import { NextResponse } from "next/server";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { AIRPORTS } from "@/lib/constants";
import type { SuggestResponse } from "@/types/flight";

const POPULAR_DESTINATIONS = ["LHR", "CDG", "DXB", "HND", "SIN", "SYD", "BCN", "LAX", "AMS", "FRA", "IST", "BKK", "HKG", "ICN", "TPE", "JNB"];
const BUDGET_ROUTES: Record<string, string[]> = {
  JFK: ["MIA", "CUN", "BCN", "LIS", "FLL"],
  LAX: ["LAS", "HNL", "SFO", "OAK", "PVG"],
  LHR: ["DUB", "AMS", "BCN", "LIS", "FRA"],
  CDG: ["BCN", "LIS", "FCO", "ATH", "PRG"],
  SIN: ["BKK", "KUL", "HKG", "CGK", "MNL"],
  DXB: ["IST", "DEL", "BOM", "CAI", "LHR"],
};

export async function GET(request: Request) {
  const limited = await isRateLimited(request, { max: 60 });
  if (!limited.success) {
    return NextResponse.json({ suggestions: [] }, rateLimitHeaders(limited, { status: 429 }));
  }

  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
  const origin = url.searchParams.get("origin")?.trim().toUpperCase() ?? "";

  const suggestions: SuggestResponse["suggestions"] = [];

  if (q.length >= 2) {
    const matching = AIRPORTS.filter(
      (a) =>
        a.city.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q),
    ).slice(0, 6);

    for (const airport of matching) {
      suggestions.push({
        label: `Fly to ${airport.city} (${airport.code})`,
        type: "destination",
        destination: airport.code,
      });
    }

    const originAirport = AIRPORTS.find((a) => a.code === origin);
    if (originAirport) {
      for (const dest of (BUDGET_ROUTES[origin] ?? []).slice(0, 3)) {
        const d = AIRPORTS.find((a) => a.code === dest);
        if (d) {
          suggestions.push({
            label: `${originAirport.city} → ${d.city} from budget fares`,
            type: "route",
            origin,
            destination: dest,
          });
        }
      }
    }
  } else {
    // Trending when no query: budget routes from the origin + popular destinations.
    const source = AIRPORTS.find((a) => a.code === origin);
    if (source) {
      const budget = (BUDGET_ROUTES[origin] ?? POPULAR_DESTINATIONS.slice(0, 3)).slice(0, 4);
      for (const dest of budget) {
        const d = AIRPORTS.find((a) => a.code === dest);
        if (d) {
          suggestions.push({
            label: `${source.city} → ${d.city}`,
            type: "route",
            origin,
            destination: dest,
          });
        }
      }
    } else {
      for (const dest of POPULAR_DESTINATIONS.slice(0, 6)) {
        const d = AIRPORTS.find((a) => a.code === dest);
        if (d) {
          suggestions.push({
            label: `Explore ${d.city} (${d.code})`,
            type: "destination",
            destination: dest,
          });
        }
      }
    }
    suggestions.push({
      label: "Show me this week's flight deals",
      type: "action",
      query: "deals",
    });
  }

  return NextResponse.json({ suggestions: suggestions.slice(0, 8) }, rateLimitHeaders(limited));
}
