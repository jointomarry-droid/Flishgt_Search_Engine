import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { FlightSearchForm, type SearchLabels } from "@/components/search/flight-search-form";
import { DealCard } from "@/components/deals/deal-card";
import { detectLocale, translate } from "@/lib/i18n";
import { generateDeals } from "@/server/deals";
import { AIRPORTS, SITE_NAME } from "@/lib/constants";
import { toJsonLd } from "@/lib/utils";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — Cheap flights | Compare 100+ airlines & OTAs`,
  },
  description:
    "Search and compare flight prices from hundreds of airlines and travel agencies in real time. Find the cheapest flights with SkyMeta.",
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const currency = cookieStore.get("currency")?.value ?? "USD";
  const t = (key: string, params?: Record<string, string | number>) => translate(locale, key, params);

  const searchLabels: SearchLabels = {
    from: t("search.from"),
    to: t("search.to"),
    depart: t("search.depart"),
    return: t("search.return"),
    passengers: t("search.passengers"),
    cabin: t("search.cabin"),
    cabinLabels: {
      economy: t("search.cabin.economy"),
      premium_economy: t("search.cabin.premium_economy"),
      business: t("search.cabin.business"),
      first: t("search.cabin.first"),
    },
    tripLabels: {
      one_way: t("search.trip.one_way"),
      round_trip: t("search.trip.round_trip"),
      multi_city: t("search.trip.multi_city"),
    },
    flexible: t("search.flexible"),
    nearby: t("search.nearby"),
    button: t("search.button"),
    swap: t("search.swap"),
    addFlight: t("search.add-flight"),
    removeFlight: t("search.remove-flight"),
    airportPlaceholder: t("search.airport.placeholder"),
    passengerLabel: t("search.passengers.only"),
    adults: t("search.passengers.adult"),
    children: t("search.passengers.child"),
    infants: t("search.passengers.infant"),
    directOnly: t("results.direct"),
  };

  const deals = generateDeals({ currency, limit: 6 });
  const popular = AIRPORTS.filter((a) => ["LHR", "CDG", "DXB", "HND", "SYD", "SIN", "BCN", "LAX"].includes(a.code)).slice(0, 8);

  const jsonLd = toJsonLd({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://skymeta.example",
    potentialAction: {
      "@type": "SearchAction",
      target: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://skymeta.example"}/flights?origin={origin}&destination={destination}&date={date}`,
      "query-input": "required name=origin",
    },
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.25) 0, transparent 40%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.15) 0, transparent 35%)" }} />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
              </svg>
              {t("home.hero.badge")}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {t("home.hero.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-brand-100 sm:text-lg">
              {t("home.hero.subtitle")}
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl">
            <FlightSearchForm labels={searchLabels} initialCurrency={currency} />
          </div>
        </div>
      </section>

      {/* Popular destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t("home.popular")}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("home.popular.subtitle")}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {popular.map((airport) => (
            <PopularCard key={airport.code} code={airport.code} city={airport.city} />
          ))}
        </div>
      </section>

      {/* Deals */}
      <section className="bg-slate-50 py-14 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t("home.deals")}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("home.deals.subtitle")}</p>
            </div>
            <Link href="/deals" className="text-sm font-semibold text-brand-600 hover:underline">
              {t("nav.deals")} →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deals.map((deal) => (
              <DealCard key={deal.id} deal={deal} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t("home.how.title")}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("home.how.subtitle")}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((step) => (
            <div key={step} className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-xl font-extrabold text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                {step}
              </div>
              <h3 className="mb-2 font-bold text-slate-900 dark:text-white">{t(`home.how.${step}.title`)}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t(`home.how.${step}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-brand-600 to-brand-800 px-8 py-12 text-center sm:px-12">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">{t("home.cta.title")}</h2>
            <p className="mt-2 max-w-xl text-brand-100">{t("home.cta.text")}</p>
          </div>
          <Link
            href="/auth/register"
            className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-lg transition-transform hover:scale-105"
          >
            {t("home.cta.button")}
          </Link>
        </div>
      </section>
    </>
  );
}

function PopularCard({ code, city }: { code: string; city: string }) {
  const imageMap: Record<string, string> = {
    LHR: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad",
    CDG: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34",
    DXB: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
    HND: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
    SYD: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9",
    SIN: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd",
    BCN: "https://images.unsplash.com/photo-1583422409516-2895a77efded",
    LAX: "https://images.unsplash.com/photo-1549638441-b787d2e11f14",
  };
  const image = imageMap[code] ?? "https://images.unsplash.com/photo-1436491865332-7a61a109cc05";
  return (
    <Link
      href={`/flights?trip=round_trip&origin=JFK&destination=${code}&date=${addDate(21)}&returnDate=${addDate(28)}&passengers=1&cabin=economy`}
      className="group relative h-40 overflow-hidden rounded-2xl sm:h-52"
    >
      <Image
        src={image}
        alt={city}
        fill
        sizes="(max-width: 768px) 50vw, 25vw"
        className="object-cover transition-transform duration-500 group-hover:scale-110"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      <div className="absolute bottom-0 left-0 p-4">
        <p className="text-base font-bold text-white">{city}</p>
        <p className="text-xs text-white/80">{code}</p>
      </div>
    </Link>
  );
}

function addDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
