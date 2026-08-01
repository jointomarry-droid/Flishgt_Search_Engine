import { NextResponse } from "next/server";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { getRate } from "@/lib/currency";
import { SUPPORTED_CURRENCIES } from "@/lib/constants";

export async function GET(request: Request) {
  const limited = await isRateLimited(request, { max: 120 });
  if (!limited.success) {
    return NextResponse.json({ error: "Rate limited" }, rateLimitHeaders(limited, { status: 429 }));
  }

  const url = new URL(request.url);
  const base = url.searchParams.get("base")?.toUpperCase() ?? "USD";

  if (!getRate(base)) {
    return NextResponse.json({ error: "Unsupported currency" }, rateLimitHeaders(limited, { status: 400 }));
  }

  const rates: Record<string, number> = {};
  for (const c of SUPPORTED_CURRENCIES) {
    rates[c.code] = +(getRate(c.code) / getRate(base)).toFixed(6);
  }

  return NextResponse.json(
    {
      base,
      updatedAt: new Date().toISOString(),
      rates,
      currencies: SUPPORTED_CURRENCIES,
    },
    rateLimitHeaders(limited),
  );
}
