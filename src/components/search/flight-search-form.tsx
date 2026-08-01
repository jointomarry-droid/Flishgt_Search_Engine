"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AirportInput } from "@/components/search/airport-input";
import type { AirportResult } from "@/server/airports";
import type { CabinClass, TripType } from "@/types/flight";
import { cn } from "@/lib/utils";
import { todayIso, addDays } from "@/lib/utils";

export interface SearchLabels {
  from: string;
  to: string;
  depart: string;
  return: string;
  passengers: string;
  cabin: string;
  cabinLabels: Record<CabinClass, string>;
  tripLabels: Record<TripType, string>;
  flexible: string;
  nearby: string;
  button: string;
  swap: string;
  addFlight: string;
  removeFlight: string;
  airportPlaceholder: string;
  passengerLabel: string;
  adults: string;
  children: string;
  infants: string;
  directOnly: string;
}

interface LegField {
  origin: string;
  destination: string;
  date: string;
}

const CABIN_CLASSES: CabinClass[] = ["economy", "premium_economy", "business", "first"];

export function FlightSearchForm({
  labels,
  initialCurrency,
}: {
  labels: SearchLabels;
  initialCurrency: string;
}) {
  const router = useRouter();
  const [tripType, setTripType] = useState<TripType>("round_trip");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departDate, setDepartDate] = useState(addDays(new Date(), 21).toISOString().slice(0, 10));
  const [returnDate, setReturnDate] = useState(addDays(new Date(), 28).toISOString().slice(0, 10));
  const [legs, setLegs] = useState<LegField[]>([
    { origin: "", destination: "", date: addDays(new Date(), 21).toISOString().slice(0, 10) },
  ]);
  const [adults, setAdults] = useState(1);
  const [cabinClass, setCabinClass] = useState<CabinClass>("economy");
  const [flexibleDays, setFlexibleDays] = useState(0);
  const [nearbyAirports, setNearbyAirports] = useState(false);
  const [directOnly, setDirectOnly] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const passengers = adults;

  const originAirports = useMemo(() => {
    if (tripType !== "multi_city") return [origin];
    return legs.map((l) => l.origin).filter(Boolean);
  }, [tripType, legs, origin]);
  const destinationAirports = useMemo(() => {
    if (tripType !== "multi_city") return [destination];
    return legs.map((l) => l.destination).filter(Boolean);
  }, [tripType, legs, destination]);

  const canSubmit =
    tripType === "multi_city"
      ? legs.every((l) => l.origin && l.destination && l.date)
      : Boolean(origin && destination && departDate && (tripType === "one_way" || returnDate));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const params = new URLSearchParams();
    params.set("trip", tripType);
    params.set("origin", tripType === "multi_city" ? legs[0].origin : origin);
    params.set("destination", tripType === "multi_city" ? legs[0].destination : destination);
    params.set("date", tripType === "multi_city" ? legs[0].date : departDate);
    if (tripType === "round_trip") params.set("returnDate", returnDate);
    params.set("passengers", String(passengers));
    params.set("cabin", cabinClass);
    if (flexibleDays > 0) params.set("flexible", String(flexibleDays));
    if (nearbyAirports) params.set("nearby", "1");
    if (directOnly) params.set("direct", "1");
    if (tripType === "multi_city") {
      params.set("legs", JSON.stringify(legs));
    }

    router.push(`/flights?${params.toString()}`);
  };

  const swapRoute = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const updateLeg = (index: number, field: keyof LegField, value: string) => {
    setLegs((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Trip type tabs */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(Object.keys(labels.tripLabels) as TripType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTripType(type)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              tripType === type
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-white/80 text-slate-600 hover:bg-white dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800",
            )}
          >
            {labels.tripLabels[type]}
          </button>
        ))}
      </div>

      {tripType === "multi_city" ? (
        <div className="space-y-3">
          {legs.map((leg, index) => (
            <div key={index} className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                <AirportInput
                  id={`mc-from-${index}`}
                  value={leg.origin}
                  onChange={(_a, code) => updateLeg(index, "origin", code)}
                  placeholder={labels.airportPlaceholder}
                  label={labels.from}
                  exclude={destinationAirports.filter((d) => d !== leg.destination)}
                />
                <AirportInput
                  id={`mc-to-${index}`}
                  value={leg.destination}
                  onChange={(_a, code) => updateLeg(index, "destination", code)}
                  placeholder={labels.airportPlaceholder}
                  label={labels.to}
                  exclude={originAirports.filter((o) => o !== leg.origin)}
                />
                <div className="min-w-[150px]">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {labels.depart}
                  </label>
                  <input
                    type="date"
                    value={leg.date}
                    min={todayIso()}
                    onChange={(e) => updateLeg(index, "date", e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                {legs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLegs((prev) => prev.filter((_, i) => i !== index))}
                    className="mb-1 inline-flex h-10 items-center gap-1 rounded-xl px-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                    {labels.removeFlight}
                  </button>
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setLegs((prev) => [
                ...prev,
                { origin: "", destination: "", date: addDays(new Date(), 21).toISOString().slice(0, 10) },
              ])
            }
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-brand-400 px-4 py-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-50 dark:border-brand-500/60 dark:text-brand-300 dark:hover:bg-brand-950/30"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {labels.addFlight}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <AirportInput
              id="from"
              value={origin}
              onChange={(_a, code) => setOrigin(code)}
              placeholder={labels.airportPlaceholder}
              label={labels.from}
              exclude={destination ? [destination] : []}
              onFocus={() => setOptionsOpen(false)}
            />
            <div className="hidden lg:block">
              <button
                type="button"
                onClick={swapRoute}
                className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-transform hover:rotate-180 hover:bg-brand-50 hover:text-brand-600 dark:bg-slate-800 dark:text-slate-400"
                title={labels.swap}
                aria-label={labels.swap}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M7 7h13M17 3l4 4-4 4M17 17H4M7 13l-4 4 4 4" />
                </svg>
              </button>
            </div>
            <AirportInput
              id="to"
              value={destination}
              onChange={(_a, code) => setDestination(code)}
              placeholder={labels.airportPlaceholder}
              label={labels.to}
              exclude={origin ? [origin] : []}
              onFocus={() => setOptionsOpen(false)}
            />
            <div className="min-w-[150px]">
              <label htmlFor="depart" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {labels.depart}
              </label>
              <input
                id="depart"
                type="date"
                value={departDate}
                min={todayIso()}
                onChange={(e) => setDepartDate(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            {tripType === "round_trip" && (
              <div className="min-w-[150px]">
                <label htmlFor="return" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {labels.return}
                </label>
                <input
                  id="return"
                  type="date"
                  value={returnDate}
                  min={departDate || todayIso()}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Options row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOptionsOpen((o) => !o)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold shadow-sm ring-1 transition-colors dark:bg-slate-900",
              optionsOpen
                ? "ring-brand-500 text-brand-600"
                : "ring-slate-200 text-slate-700 hover:ring-brand-300 dark:ring-slate-700 dark:text-slate-200",
            )}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6" />
            </svg>
            {adults} {labels.adults.toLowerCase()}
            <span className="text-slate-300 dark:text-slate-600">|</span>
            {labels.cabinLabels[cabinClass]}
            <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {optionsOpen && (
            <div className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {labels.passengers}
              </p>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{labels.adults}</p>
                  <p className="text-xs text-slate-400">{labels.passengerLabel}</p>
                </div>
                <Stepper value={adults} onChange={(v) => setAdults(Math.min(9, Math.max(1, v)))} min={1} max={9} />
              </div>

              <p className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {labels.cabin}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CABIN_CLASSES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCabinClass(c)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors",
                      cabinClass === c
                        ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                        : "border-slate-200 text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:text-slate-300",
                    )}
                  >
                    {labels.cabinLabels[c]}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700 dark:text-slate-200">
                  <span>{labels.flexible}</span>
                  <select
                    value={flexibleDays}
                    onChange={(e) => setFlexibleDays(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value={0}>0</option>
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </label>
                <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700 dark:text-slate-200">
                  <span>{labels.directOnly}</span>
                  <input
                    type="checkbox"
                    checked={directOnly}
                    onChange={(e) => setDirectOnly(e.target.checked)}
                    className="h-4 w-4 rounded accent-brand-600"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700 dark:text-slate-200">
                  <span>{labels.nearby}</span>
                  <input
                    type="checkbox"
                    checked={nearbyAirports}
                    onChange={(e) => setNearbyAirports(e.target.checked)}
                    className="h-4 w-4 rounded accent-brand-600"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="ml-auto">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-7 text-base font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300 disabled:shadow-none"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            {labels.button}
          </button>
        </div>
      </div>
    </form>
  );
}

function Stepper({
  value,
  onChange,
  min,
  max,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-600"
        aria-label="Decrease"
      >
        −
      </button>
      <span className="w-6 text-center text-base font-bold text-slate-900 dark:text-white">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-600"
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
}
