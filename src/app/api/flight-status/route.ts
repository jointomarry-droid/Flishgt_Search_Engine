import { NextResponse } from "next/server";
import { z } from "zod";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { getFlightStatus, normalizeFlightNumber } from "@/server/flight-status";

const statusSchema = z.object({
  flight: z.string().min(4).max(10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  const limited = await isRateLimited(request, { max: 60 });
  if (!limited.success) {
    return NextResponse.json({ error: "Rate limited" }, rateLimitHeaders(limited, { status: 429 }));
  }

  const url = new URL(request.url);
  const flight = url.searchParams.get("flight") ?? "";
  const date = url.searchParams.get("date") ?? undefined;
  const parsed = statusSchema.safeParse({ flight, date });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid flight number. Expected e.g. AA100." }, rateLimitHeaders(limited, { status: 400 }));
  }

  try {
    const { airlineCode, flightNumber } = normalizeFlightNumber(parsed.data.flight);
    const status = getFlightStatus(airlineCode, flightNumber, parsed.data.date ? new Date(parsed.data.date) : new Date());
    return NextResponse.json({ status }, rateLimitHeaders(limited));
  } catch {
    return NextResponse.json({ error: "Invalid flight number format" }, rateLimitHeaders(limited, { status: 400 }));
  }
}
