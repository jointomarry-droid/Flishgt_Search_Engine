"use client";

import { useState } from "react";
import type { FlightStatus } from "@/types/flight";
import { getAirport } from "@/lib/constants";
import { formatTime, formatDateTime } from "@/lib/format";
import { Badge, Button, Input, Skeleton } from "@/components/ui";

export interface StatusLabels {
  title: string;
  subtitle: string;
  number: string;
  search: string;
  onTime: string;
  delayed: string;
  boarding: string;
  departed: string;
  arrived: string;
  cancelled: string;
  diverted: string;
  from: string;
  to: string;
  scheduled: string;
  estimated: string;
  terminal: string;
  gate: string;
  baggage: string;
  progress: string;
  lastUpdated: string;
  error: string;
  placeholder: string;
}

export function FlightStatusClient({ labels }: { labels: StatusLabels }) {
  const [flight, setFlight] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<FlightStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (flight.trim().length < 3) return;
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/flight-status?flight=${encodeURIComponent(flight.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? labels.error);
        return;
      }
      setStatus(data.status);
    } catch {
      setError(labels.error);
    } finally {
      setLoading(false);
    }
  };

  const statusTone = (s: string) => {
    switch (s) {
      case "on_time":
        return "green";
      case "arrived":
        return "green";
      case "boarding":
        return "sky";
      case "departed":
        return "brand";
      case "delayed":
        return "amber";
      case "diverted":
        return "amber";
      case "cancelled":
        return "red";
      default:
        return "slate";
    }
  };

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      on_time: labels.onTime,
      delayed: labels.delayed,
      boarding: labels.boarding,
      departed: labels.departed,
      arrived: labels.arrived,
      cancelled: labels.cancelled,
      diverted: labels.diverted,
    };
    return map[s] ?? s;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{labels.title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{labels.subtitle}</p>
      </div>

      <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <Input
            value={flight}
            onChange={(e) => setFlight(e.target.value.toUpperCase())}
            placeholder={labels.placeholder}
            className="h-12 pl-10"
            aria-label={labels.number}
          />
        </div>
        <Button type="submit" size="lg" loading={loading} className="sm:w-44">
          {labels.search}
        </Button>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-8 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}

      {status && !loading && (
        <div className="fade-in-up mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{status.airline}</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{status.flightNumber}</p>
            </div>
            <Badge tone={statusTone(status.status) as "green"} className="px-3 py-1 text-sm">
              {statusLabel(status.status)}
            </Badge>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatTime(status.scheduledDeparture)}</p>
                <p className="text-sm font-semibold text-brand-600">{status.from}</p>
                <p className="text-xs text-slate-400">{getAirport(status.from)?.city}</p>
              </div>
              <div className="flex-1 px-2">
                <div className="relative flex items-center">
                  <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />
                  <div className={`absolute left-0 top-0 h-0.5 ${status.status === "arrived" ? "bg-emerald-500" : "bg-brand-500"}`} style={{ width: `${status.progressPercent}%` }} />
                </div>
                <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {labels.progress} {status.progressPercent}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatTime(status.scheduledArrival)}</p>
                <p className="text-sm font-semibold text-brand-600">{status.to}</p>
                <p className="text-xs text-slate-400">{getAirport(status.to)?.city}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
              <div>
                <p className="text-xs text-slate-400">{labels.scheduled}</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {formatDateTime(status.scheduledDeparture)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">{labels.estimated}</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {formatDateTime(status.estimatedArrival)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">{labels.terminal}</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">{status.terminal}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">{labels.gate}</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">{status.gate}</p>
              </div>
              {status.baggageBelt && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-400">{labels.baggage}</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{status.baggageBelt}</p>
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-right text-xs text-slate-400">
            {labels.lastUpdated}: {formatDateTime(status.lastUpdated)}
          </p>
        </div>
      )}
    </div>
  );
}
