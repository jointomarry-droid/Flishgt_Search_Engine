"use client";

import { useState } from "react";
import type { Offer } from "@/types/flight";
import { getAirport, getAirline } from "@/lib/constants";
import { formatTime, formatDuration, formatDateShort } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface CardLabels {
  book: string;
  direct: string;
  stopsShort: string;
  stopsLong: string;
  duration: string;
  operated: string;
  refundableYes: string;
  refundableNo: string;
  carryonOnly: string;
  checkedBag: string;
  via: string;
  perPrice: string;
  total: string;
  priceHint: string;
  save: string;
  saved: string;
  roundTrip: string;
  oneWay: string;
  multiCity: string;
}

interface FlightCardProps {
  offer: Offer;
  labels: CardLabels;
  currencySymbol: string;
  passengers: number;
  saved?: boolean;
  onToggleSave?: (offer: Offer) => void;
  index?: number;
}

export function FlightCard({ offer, labels, currencySymbol, passengers, saved, onToggleSave, index = 0 }: FlightCardProps) {
  const [isSaved, setIsSaved] = useState(saved);
  const legs = offer.segments;
  const firstLeg = legs[0];

  const totalPrice = offer.price;
  const perPassenger = Math.round(totalPrice / passengers);

  const flight = (segIdx: number) => firstLeg[segIdx] ?? firstLeg[0];
  const dep = flight(0);
  const arr = firstLeg[firstLeg.length - 1];
  const airline = getAirline(dep.airline);
  const viaCity = offer.stops > 0 ? getAirport(dep.to)?.city : null;

  const tripLabel = offer.tripType === "round_trip" ? labels.roundTrip : offer.tripType === "one_way" ? labels.oneWay : labels.multiCity;

  const handleSave = () => {
    const next = !isSaved;
    setIsSaved(next);
    onToggleSave?.(offer);
  };

  return (
    <div className="fade-in-up group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Times + airline */}
        <div className="flex flex-1 items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {dep.airline}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <span>{formatTime(dep.departure)}</span>
              <span className="text-sm font-semibold text-slate-400">{dep.from}</span>
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {airline?.name ?? dep.airline}
              {offer.stops > 0 && firstLeg.length > 1 && (
                <span className="text-slate-400"> · {labels.operated.replace("{airline}", dep.airline)}</span>
              )}
            </p>
          </div>
        </div>

        {/* Duration + stops line */}
        <div className="hidden flex-1 flex-col items-center px-2 sm:flex">
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>
              {offer.stops === 0
                ? labels.direct
                : offer.stops === 1
                  ? labels.stopsShort.replace("{n}", "1")
                  : labels.stopsLong.replace("{n}", String(offer.stops))}
            </span>
          </div>
          <div className="flex w-full items-center gap-2">
            <div className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
            <svg className="h-3.5 w-3.5 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
            </svg>
            <div className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {formatDuration(offer.totalDurationMinutes)}
            {viaCity ? ` · ${viaCity}` : ""}
          </p>
        </div>

        {/* Arrival */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <span>{formatTime(arr.arrival)}</span>
            <span className="text-sm font-semibold text-slate-400">{arr.to}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatDateShort(arr.arrival)}
            {arr.arrival.slice(0, 10) !== dep.departure.slice(0, 10) && " +1"}
          </p>
        </div>

        {/* Mobile duration */}
        <div className="flex items-center justify-between text-xs text-slate-500 sm:hidden">
          <span>
            {offer.stops === 0
              ? labels.direct
              : offer.stops === 1
                ? labels.stopsShort.replace("{n}", "1")
                : labels.stopsLong.replace("{n}", String(offer.stops))}
          </span>
          <span>{formatDuration(offer.totalDurationMinutes)}</span>
        </div>

        {/* Price + book */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 sm:min-w-[190px] sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="text-right">
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              {currencySymbol}
              {perPassenger.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">
              {labels.perPrice} · {labels.via.replace("{provider}", offer.source)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onToggleSave && (
              <button
                onClick={handleSave}
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                  isSaved
                    ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-700 dark:bg-amber-950/40"
                    : "border-slate-200 text-slate-400 hover:border-amber-300 hover:text-amber-500 dark:border-slate-700",
                )}
                aria-label={isSaved ? labels.saved : labels.save}
                title={isSaved ? labels.saved : labels.save}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
            )}
            <a
              href={offer.deepLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              {labels.book}
            </a>
          </div>
        </div>
      </div>

      {/* Meta row */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className={cn("h-1.5 w-1.5 rounded-full", offer.refundable ? "bg-emerald-500" : "bg-red-400")} />
          {offer.refundable ? labels.refundableYes : labels.refundableNo}
        </span>
        <span>
          {offer.baggage.checked
            ? labels.checkedBag
            : offer.baggage.carryOn
              ? labels.carryonOnly
              : "—"}
        </span>
        <span>{tripLabel}</span>
        <span className="ml-auto font-medium text-slate-400">{labels.priceHint}</span>
      </div>
    </div>
  );
}
