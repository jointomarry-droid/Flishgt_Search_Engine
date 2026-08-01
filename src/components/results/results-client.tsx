"use client";

import { useMemo, useState } from "react";
import type { Offer, SearchResult } from "@/types/flight";
import { FlightCard } from "@/components/results/flight-card";
import { Badge, Button, Skeleton } from "@/components/ui";
import { getAirline } from "@/lib/constants";
import { cn } from "@/lib/utils";

type SortKey = "best" | "price" | "duration" | "departure";

export interface ResultsLabels {
  title: string;
  subtitle: string;
  sortBest: string;
  sortPrice: string;
  sortDuration: string;
  sortDeparture: string;
  filtersTitle: string;
  stopsLabel: string;
  airlinesLabel: string;
  priceRange: string;
  direct: string;
  stopsOne: string;
  stopsMany: string;
  refundable: string;
  refundableOnly: string;
  baggageOnly: string;
  apply: string;
  reset: string;
  cached: string;
  empty: string;
  fromOrigin: string;
}

interface ResultsClientProps {
  result: SearchResult;
  labels: ResultsLabels;
  currencySymbol: string;
  locale: string;
  isAuthenticated: boolean;
  passengers: number;
  cityFrom: string;
  cityTo: string;
}

export function ResultsClient({
  result,
  labels,
  currencySymbol,
  locale,
  isAuthenticated,
  passengers,
  cityFrom,
  cityTo,
}: ResultsClientProps) {
  const [selectedStops, setSelectedStops] = useState<number[]>([]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [refundableOnly, setRefundableOnly] = useState(false);
  const [baggageOnly, setBaggageOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("best");
  const [savedOffers, setSavedOffers] = useState<Set<string>>(new Set());

  const offers = result.offers;
  const meta = result.meta;

  const airlines = useMemo(() => {
    const counts = new Map<string, number>();
    for (const offer of offers) {
      const code = offer.segments[0]?.[0]?.airline;
      if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([code, count]) => ({ code, name: getAirline(code)?.name ?? code, count }))
      .sort((a, b) => b.count - a.count);
  }, [offers]);

  const minPrice = offers.length ? Math.min(...offers.map((o) => o.price)) : 0;
  const maxOfferPrice = offers.length ? Math.max(...offers.map((o) => o.price)) : 1000;
  const sliderMax = Math.max(100, Math.ceil(maxOfferPrice / 100) * 100);

  const filtered = useMemo(() => {
    let list = offers;
    if (selectedStops.length) {
      list = list.filter((o) => selectedStops.includes(o.stops));
    }
    if (selectedAirlines.length) {
      const set = new Set(selectedAirlines);
      list = list.filter((o) => o.segments.every((leg) => leg.every((s) => set.has(s.airline))));
    }
    if (maxPrice) {
      list = list.filter((o) => o.price <= maxPrice);
    }
    if (refundableOnly) list = list.filter((o) => o.refundable);
    if (baggageOnly) list = list.filter((o) => o.baggage.checked);
    return list;
  }, [offers, selectedStops, selectedAirlines, maxPrice, refundableOnly, baggageOnly]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    switch (sort) {
      case "price":
        list.sort((a, b) => a.price - b.price);
        break;
      case "duration":
        list.sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes);
        break;
      case "departure":
        list.sort((a, b) => a.segments[0][0].departure.localeCompare(b.segments[0][0].departure));
        break;
      default:
        list.sort((a, b) => b.score - a.score);
    }
    return list;
  }, [filtered, sort]);

  const toggleStops = (stop: number) =>
    setSelectedStops((prev) => (prev.includes(stop) ? prev.filter((s) => s !== stop) : [...prev, stop]));

  const toggleAirline = (code: string) =>
    setSelectedAirlines((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const resetFilters = () => {
    setSelectedStops([]);
    setSelectedAirlines([]);
    setMaxPrice(null);
    setRefundableOnly(false);
    setBaggageOnly(false);
  };

  const handleToggleSave = async (offer: Offer) => {
    if (!isAuthenticated) {
      window.location.href = "/auth/signin";
      return;
    }
    const willSave = !savedOffers.has(offer.id);
    try {
      await fetch("/api/favorites", {
        method: willSave ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer }),
      });
      setSavedOffers((prev) => {
        const next = new Set(prev);
        if (willSave) next.add(offer.id);
        else next.delete(offer.id);
        return next;
      });
    } catch {
      /* ignore */
    }
  };

  const hasActiveFilters =
    selectedStops.length > 0 || selectedAirlines.length > 0 || maxPrice !== null || refundableOnly || baggageOnly;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {labels.title.replace("{from}", cityFrom).replace("{to}", cityTo)}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {meta.cached && <Badge tone="sky" className="mr-2">{labels.cached}</Badge>}
          {labels.subtitle
            .replace("{count}", String(sorted.length))
            .replace("{price}", meta.lowest !== null ? `${currencySymbol}${perPerson(meta.lowest, passengers)}` : "—")}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Filters */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-20">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{labels.filtersTitle}</h2>
              {hasActiveFilters && (
                <button onClick={resetFilters} className="text-xs font-semibold text-brand-600 hover:underline">
                  {labels.reset}
                </button>
              )}
            </div>

            {/* Stops */}
            <FilterSection title={labels.stopsLabel}>
              {[0, 1, 2].map((stop) => {
                const count = offers.filter((o) => o.stops === stop).length;
                if (count === 0) return null;
                return (
                  <FilterCheckbox
                    key={stop}
                    label={stop === 0 ? labels.direct : stop === 1 ? labels.stopsOne : labels.stopsMany.replace("{n}", "2")}
                    count={count}
                    checked={selectedStops.includes(stop)}
                    onChange={() => toggleStops(stop)}
                  />
                );
              })}
            </FilterSection>

            {/* Price range */}
            <FilterSection title={labels.priceRange}>
              <div className="px-1">
                <input
                  type="range"
                  min={Math.floor(minPrice / 100) * 100}
                  max={sliderMax}
                  step={50}
                  value={maxPrice ?? sliderMax}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
                <div className="mt-1 flex justify-between text-xs text-slate-400">
                  <span>{currencySymbol}{minPrice}</span>
                  <span className="font-semibold text-brand-600">
                    {maxPrice ? `≤ ${currencySymbol}${maxPrice}` : `${currencySymbol}${sliderMax}+`}
                  </span>
                </div>
              </div>
            </FilterSection>

            {/* Airlines */}
            <FilterSection title={labels.airlinesLabel}>
              <div className="space-y-1.5">
                {airlines.slice(0, 8).map((a) => (
                  <FilterCheckbox
                    key={a.code}
                    label={a.name}
                    count={a.count}
                    checked={selectedAirlines.includes(a.code)}
                    onChange={() => toggleAirline(a.code)}
                  />
                ))}
              </div>
            </FilterSection>

            {/* Toggles */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              <FilterCheckbox label={labels.refundableOnly} checked={refundableOnly} onChange={() => setRefundableOnly((v) => !v)} />
              <FilterCheckbox label={labels.baggageOnly} checked={baggageOnly} onChange={() => setBaggageOnly((v) => !v)} />
            </div>

            <Button className="mt-4 w-full" onClick={resetFilters} variant="outline" size="sm">
              {labels.reset}
            </Button>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {/* Sort bar */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <SortPill active={sort === "best"} onClick={() => setSort("best")}>{labels.sortBest}</SortPill>
            <SortPill active={sort === "price"} onClick={() => setSort("price")}>{labels.sortPrice}</SortPill>
            <SortPill active={sort === "duration"} onClick={() => setSort("duration")}>{labels.sortDuration}</SortPill>
            <SortPill active={sort === "departure"} onClick={() => setSort("departure")}>{labels.sortDeparture}</SortPill>
            <span className="ml-auto text-xs text-slate-400">
              {sorted.length} {labels.fromOrigin}
            </span>
          </div>

          {sorted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-700">
              <svg className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5M8 11h6" />
              </svg>
              <p className="text-sm text-slate-500 dark:text-slate-400">{labels.empty}</p>
              <Button className="mt-4" variant="outline" size="sm" onClick={resetFilters}>
                {labels.reset}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {sorted.map((offer, i) => (
                <FlightCard
                  key={offer.id}
                  offer={offer}
                  labels={cardLabels(locale)}
                  currencySymbol={currencySymbol}
                  passengers={passengers}
                  index={i}
                  saved={savedOffers.has(offer.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}

          {meta.cached && (
            <p className="mt-6 text-center text-xs text-slate-400">
              {labels.cached} · {new Date().toLocaleTimeString(locale === "zh" || locale === "ja" ? locale : "en-US")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function perPerson(total: number, passengers: number): string {
  return Math.round(total / passengers).toLocaleString();
}

function cardLabels(locale: string) {
  return {
    book: "Select",
    direct: "Nonstop",
    stopsShort: "{n} stop",
    stopsLong: "{n} stops",
    duration: "{h}h {m}m",
    operated: "Operated by {airline}",
    refundableYes: "Refundable",
    refundableNo: "Non-refundable",
    carryonOnly: "Carry-on only",
    checkedBag: "Carry-on + checked bag",
    via: "via {provider}",
    perPrice: "per traveler",
    total: "total",
    priceHint: "Taxes included",
    save: "Save",
    saved: "Saved",
    roundTrip: "Round trip",
    oneWay: "One way",
    multiCity: "Multi-city",
  };
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{title}</h3>
      {children}
    </div>
  );
}

function FilterCheckbox({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 py-1">
      <span className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="h-4 w-4 rounded accent-brand-600"
        />
        {label}
      </span>
      {count !== undefined && <span className="text-xs text-slate-400">{count}</span>}
    </label>
  );
}

function SortPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-brand-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
      )}
    >
      {children}
    </button>
  );
}

export function ResultsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6">
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-4 w-96" />
      <div className="flex gap-6">
        <Skeleton className="hidden h-96 w-64 lg:block" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-9 w-full" />
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
