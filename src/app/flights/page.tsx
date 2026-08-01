import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { searchFlights } from "@/server/search";
import { ResultsClient, ResultsSkeleton, type ResultsLabels } from "@/components/results/results-client";
import { detectLocale, translate, type Locale } from "@/lib/i18n";
import { getAirport } from "@/lib/constants";
import { toJsonLd } from "@/lib/utils";
import type { SearchRequest, TripType, CabinClass } from "@/types/flight";

export const dynamic = "force-dynamic";

const searchParamsSchema = z.object({
  trip: z.enum(["one_way", "round_trip", "multi_city"]).default("round_trip"),
  origin: z.string().min(3).max(5),
  destination: z.string().min(3).max(5),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  passengers: z.coerce.number().int().min(1).max(9).default(1),
  cabin: z.enum(["economy", "premium_economy", "business", "first"]).default("economy"),
  flexible: z.coerce.number().int().min(0).max(3).default(0),
  nearby: z.enum(["0", "1"]).default("0"),
  direct: z.enum(["0", "1"]).default("0"),
  legs: z.string().optional(),
});

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const raw = await searchParams;
  const parsed = searchParamsSchema.safeParse(raw);
  if (!parsed.success) {
    return { title: "Search flights", description: "Search and compare flights" };
  }
  const { origin, destination, date } = parsed.data;
  const fromCity = getAirport(origin)?.city ?? origin;
  const toCity = getAirport(destination)?.city ?? destination;
  return {
    title: `Flights from ${fromCity} to ${toCity}`,
    description: `Compare cheap flights from ${fromCity} (${origin}) to ${toCity} (${destination}) departing ${date}. Search hundreds of airlines and OTAs in real time.`,
    alternates: { canonical: `/flights?${new URLSearchParams(raw as Record<string, string>).toString()}` },
  };
}

export default async function FlightsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const currency = cookieStore.get("currency")?.value ?? "USD";
  const t = (key: string, params?: Record<string, string | number>) => translate(locale, key, params);

  const raw = await searchParams;
  const parsed = searchParamsSchema.safeParse(raw);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950/40">
      {!parsed.success ? (
        <InvalidSearch locale={locale} />
      ) : (
        <Suspense fallback={<ResultsSkeleton />}>
          <FlightsContent
            params={parsed.data}
            locale={locale}
            currency={currency}
            t={t}
            currencySymbol={currencySymbolOf(currency)}
          />
        </Suspense>
      )}
    </div>
  );
}

function currencySymbolOf(code: string): string {
  const symbols: Record<string, string> = {
    USD: "$", EUR: "€", GBP: "£", JPY: "¥", CNY: "¥", INR: "₹", AUD: "A$", CAD: "C$",
    SGD: "S$", AED: "د.إ", BRL: "R$", MXN: "MX$", CHF: "Fr", KRW: "₩", HKD: "HK$", THB: "฿",
  };
  return symbols[code] ?? `${code} `;
}

async function FlightsContent({
  params,
  locale,
  currency,
  t,
  currencySymbol,
}: {
  params: z.infer<typeof searchParamsSchema>;
  locale: Locale;
  currency: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  currencySymbol: string;
}) {
  const { origin, destination, date, returnDate, passengers, cabin, flexible, nearby, direct } = params;

  let legs: { origin: string; destination: string; date: string }[] | undefined;
  if (params.trip === "multi_city" && params.legs) {
    try {
      const parsedLegs = JSON.parse(params.legs) as { origin: string; destination: string; date: string }[];
      if (Array.isArray(parsedLegs) && parsedLegs.length > 0 && parsedLegs.every((l) => l.origin && l.destination && l.date)) {
        legs = parsedLegs;
      }
    } catch {
      /* ignore invalid legs */
    }
  }

  const query: SearchRequest = {
    tripType: params.trip as TripType,
    origin,
    destination,
    departDate: date,
    returnDate: returnDate || null,
    legs,
    passengers,
    cabinClass: cabin as CabinClass,
    currency,
    flexibleDays: flexible,
    nearbyAirports: nearby === "1",
    nonStop: direct === "1",
  };

  const [result, session] = await Promise.all([
    searchFlights(query),
    getServerSession(authOptions).catch(() => null),
  ]);

  // Record search history (fire-and-forget for signed-in users).
  if (session?.user?.id) {
    void recordSearch(session.user.id, query, result.meta.count);
  }

  const fromCity = getAirport(origin)?.city ?? origin;
  const toCity = getAirport(destination)?.city ?? destination;

  const labels: ResultsLabels = {
    title: t("results.title"),
    subtitle: t("results.subtitle"),
    sortBest: t("results.sort.best"),
    sortPrice: t("results.sort.price"),
    sortDuration: t("results.sort.duration"),
    sortDeparture: t("results.sort.departure"),
    filtersTitle: t("results.filters.title"),
    stopsLabel: t("results.filters.stops"),
    airlinesLabel: t("results.filters.airlines"),
    priceRange: t("results.filters.priceRange"),
    direct: t("results.direct"),
    stopsOne: t("results.stops.short", { n: 1 }),
    stopsMany: t("results.stops.long"),
    refundable: t("results.refundable.yes"),
    refundableOnly: t("results.filters.refundable"),
    baggageOnly: t("results.filters.baggage"),
    apply: t("results.filters.apply"),
    reset: t("results.filters.reset"),
    cached: t("results.cached"),
    empty: t("results.empty"),
    fromOrigin: t("results.filters.title").toLowerCase(),
  };

  const jsonLd = toJsonLd({
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Flights from ${fromCity} to ${toCity}`,
    description: `Compare ${result.meta.count} flight offers from ${fromCity} (${origin}) to ${toCity} (${destination}) on ${date}.`,
    offers: {
      "@type": "AggregateOffer",
      lowPrice: result.meta.lowest,
      highPrice: result.meta.highest,
      priceCurrency: currency,
      offerCount: result.meta.count,
    },
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ResultsClient
        result={result}
        labels={labels}
        currencySymbol={currencySymbol}
        locale={locale}
        isAuthenticated={Boolean(session?.user)}
        passengers={passengers}
        cityFrom={fromCity}
        cityTo={toCity}
      />
    </>
  );
}

async function recordSearch(userId: string, query: SearchRequest, results: number) {
  try {
    await prisma.searchHistory.create({
      data: {
        userId,
        tripType: query.tripType,
        origin: query.origin,
        destination: query.destination,
        departDate: query.departDate,
        returnDate: query.returnDate ?? null,
        cabinClass: query.cabinClass,
        passengers: query.passengers,
        currency: query.currency,
        results,
      },
    });
  } catch {
    /* non-critical */
  }
}

function InvalidSearch({ locale }: { locale: string }) {
  const t = (key: string) => translate(locale as "en", key);
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="text-6xl">✈️</div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Invalid search</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Please provide a valid origin, destination and departure date.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
      >
        {t("common.back")}
      </Link>
    </div>
  );
}
