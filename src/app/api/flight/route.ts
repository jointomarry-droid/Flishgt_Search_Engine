import { NextResponse } from "next/server";
import { z } from "zod";
import { searchFlights } from "@/server/search";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import type { CabinClass, TripType } from "@/types/flight";

const searchSchema = z.object({
  tripType: z.enum(["one_way", "round_trip", "multi_city"]),
  origin: z.string().min(3).max(5),
  destination: z.string().min(3).max(5),
  departDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  passengers: z.coerce.number().int().min(1).max(9).default(1),
  cabinClass: z.enum(["economy", "premium_economy", "business", "first"]).default("economy"),
  currency: z.string().min(3).max(3).default("USD"),
  flexibleDays: z.coerce.number().int().min(0).max(3).default(0),
  nearbyAirports: z.boolean().default(false),
  nonStop: z.boolean().default(false),
  stops: z.array(z.coerce.number()).optional(),
  airlines: z.array(z.string()).optional(),
  maxPrice: z.coerce.number().nullable().optional(),
});

export async function POST(request: Request) {
  const limited = await isRateLimited(request, { max: 30 });
  if (!limited.success) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please slow down." },
      rateLimitHeaders(limited, { status: 429 }),
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search parameters", details: parsed.error.flatten() }, rateLimitHeaders(limited, { status: 400 }));
  }

  const query = {
    tripType: parsed.data.tripType as TripType,
    origin: parsed.data.origin.toUpperCase(),
    destination: parsed.data.destination.toUpperCase(),
    departDate: parsed.data.departDate,
    returnDate: parsed.data.returnDate,
    passengers: parsed.data.passengers,
    cabinClass: parsed.data.cabinClass as CabinClass,
    currency: parsed.data.currency,
    flexibleDays: parsed.data.flexibleDays,
    nearbyAirports: parsed.data.nearbyAirports,
    nonStop: parsed.data.nonStop,
    stops: parsed.data.stops,
    airlines: parsed.data.airlines,
    maxPrice: parsed.data.maxPrice,
  };

  const result = await searchFlights(query);

  const res = NextResponse.json(result, rateLimitHeaders(limited, { status: 200 }));
  res.headers.set("Cache-Control", "public, max-age=300, s-maxage=600");
  return res;
}
