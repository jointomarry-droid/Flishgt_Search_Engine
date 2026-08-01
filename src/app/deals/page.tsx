import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { DealCard } from "@/components/deals/deal-card";
import { detectLocale, translate } from "@/lib/i18n";
import { generateDeals } from "@/server/deals";
import { currencySymbol } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Today's best flight deals",
  description:
    "Hand-picked cheap flights updated hourly. Find the best flight deals from hundreds of airlines and OTAs.",
  alternates: { canonical: "/deals" },
};

export const revalidate = 3600;

export default async function DealsPage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const currency = cookieStore.get("currency")?.value ?? "USD";
  const t = (key: string) => translate(locale, key);

  const deals = generateDeals({ currency, limit: 18 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t("deals.title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t("deals.subtitle")}</p>
        <p className="mt-1 text-xs text-slate-400">
          Prices in {currency} ({currencySymbol(currency)})
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} locale={locale} />
        ))}
      </div>

      <p className="mt-10 text-center text-xs text-slate-400">
        {t("footer.priceDisclaimer")}
      </p>
    </div>
  );
}
