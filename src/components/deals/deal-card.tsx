import Link from "next/link";
import Image from "next/image";
import type { Deal } from "@/types/flight";
import { formatDateShort } from "@/lib/format";
import { getAirport, getAirline, currencySymbol } from "@/lib/constants";

export function DealCard({
  deal,
  locale,
  showDates = true,
}: {
  deal: Deal;
  locale: string;
  showDates?: boolean;
}) {
  const fromAirport = getAirport(deal.origin);
  const toAirport = getAirport(deal.destination);
  const airline = deal.airline ? getAirline(deal.airline) : null;
  const image = deal.destinations[0]?.image;

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="relative h-36 overflow-hidden">
        <Image
          src={image ?? ""}
          alt={toAirport?.city ?? deal.destination}
          fill
          sizes="(max-width: 768px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute left-3 top-3">
          <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {fromAirport?.city} → {toAirport?.city}
          </span>
        </div>
        {deal.seatsLeft && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white">
            {deal.seatsLeft} left
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="font-bold text-slate-900 dark:text-white">{deal.title}</h3>
          <p className="text-lg font-extrabold text-brand-600 dark:text-brand-400">
            {currencySymbol(deal.currency)}
            {deal.price.toLocaleString()}
          </p>
        </div>
        {showDates && deal.departDate && (
          <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
            {formatDateShort(deal.departDate, locale)}
            {deal.returnDate ? ` → ${formatDateShort(deal.returnDate, locale)}` : " · One way"}
          </p>
        )}
        {airline && <p className="mb-3 text-xs text-slate-400">{airline.name}</p>}
        {deal.blurb && <p className="mb-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">{deal.blurb}</p>}
        <Link
          href={`/flights?trip=${deal.returnDate ? "round_trip" : "one_way"}&origin=${deal.origin}&destination=${deal.destination}&date=${deal.departDate ?? ""}${deal.returnDate ? `&returnDate=${deal.returnDate}` : ""}&passengers=1&cabin=economy`}
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          View deal
        </Link>
      </div>
    </div>
  );
}
