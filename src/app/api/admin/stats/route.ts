import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id || token.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limited = await isRateLimited(request, { max: 60 });

  const [
    users,
    searches,
    events,
    trips,
    favorites,
    alerts,
    partners,
    recentEvents,
    recentSearches,
    searchHistoryAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.searchHistory.count(),
    prisma.analyticsEvent.count(),
    prisma.trip.count(),
    prisma.favorite.count(),
    prisma.priceAlert.count(),
    prisma.partner.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.analyticsEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, event: true, path: true, createdAt: true, locale: true, currency: true },
    }),
    prisma.searchHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, origin: true, destination: true, departDate: true, createdAt: true, results: true },
    }),
    prisma.searchHistory.groupBy({
      by: ["origin", "destination"],
      _count: { _all: true },
    }),
  ]);

  const topRoutes = searchHistoryAgg
    .sort((a, b) => (b._count._all ?? 0) - (a._count._all ?? 0))
    .slice(0, 10)
    .map((r) => ({
      origin: r.origin,
      destination: r.destination,
      count: r._count._all ?? 0,
    }));

  // Traffic by day (last 14 days) from analytics events.
  const since = new Date();
  since.setDate(since.getDate() - 13);
  const trafficRaw = await prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
  });
  const trafficByDay: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    trafficByDay[d.toISOString().slice(0, 10)] = 0;
  }
  for (const ev of trafficRaw) {
    const day = ev.createdAt.toISOString().slice(0, 10);
    if (day in trafficByDay) trafficByDay[day] += 1;
  }
  const traffic = Object.entries(trafficByDay).map(([date, count]) => ({ date, count }));

  // Average price from favorites.
  const favs = await prisma.favorite.findMany({ select: { price: true } });
  const prices = favs.map((f) => f.price).filter((p): p is number => p !== null);
  const avgPrice = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

  return NextResponse.json(
    {
      stats: {
        users,
        searches,
        events,
        trips,
        favorites,
        alerts,
        avgPrice,
      },
      traffic,
      topRoutes,
      recentEvents,
      recentSearches,
      partners,
    },
    rateLimitHeaders(limited),
  );
}
