"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { AirportResult } from "@/server/airports";

interface AirportInputProps {
  value: string;
  onChange: (airport: AirportResult | null, code: string) => void;
  placeholder?: string;
  label?: string;
  autoFocus?: boolean;
  exclude?: string[];
  onFocus?: () => void;
  id?: string;
}

const AIRPORT_SWAP = { icon: "⇄" as const };

export function AirportInput({
  value,
  onChange,
  placeholder,
  label,
  autoFocus,
  exclude = [],
  onFocus,
  id,
}: AirportInputProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<AirportResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/airports?q=${encodeURIComponent(q)}`, {
          signal: controllerRef.current?.signal,
        });
        const data = await res.json();
        const filtered = (data.airports ?? []).filter(
          (a: AirportResult) => !exclude.includes(a.code),
        );
        setResults(filtered);
        setOpen(true);
        setHighlighted(0);
      } catch {
        /* aborted or failed */
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, exclude]);

  const selectAirport = (airport: AirportResult) => {
    setQuery(`${airport.city} (${airport.code})`);
    onChange(airport, airport.code);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectAirport(results[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative flex-1" ref={boxRef}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </label>
      )}
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={id}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(null, "");
          }}
          onFocus={() => {
            onFocus?.();
            if (results.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
        />
        {query && (
          <button
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            onClick={() => {
              setQuery("");
              onChange(null, "");
            }}
            aria-label="Clear"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        )}
      </div>

      {open && (results.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {loading && results.length === 0 ? (
            <div className="space-y-2 p-3">
              <div className="skeleton h-8 rounded-lg" />
              <div className="skeleton h-8 rounded-lg" />
              <div className="skeleton h-8 rounded-lg" />
            </div>
          ) : (
            <ul className="max-h-64 overflow-y-auto py-1">
              {results.map((airport, i) => (
                <li key={airport.code}>
                  <button
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                      i === highlighted ? "bg-brand-50 dark:bg-brand-900/30" : "",
                    )}
                    onMouseEnter={() => setHighlighted(i)}
                    onClick={() => selectAirport(airport)}
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {airport.code}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {airport.display}
                      </span>
                      <span className="block truncate text-xs text-slate-400">
                        {airport.sublabel}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {results.length === 0 && (
                <li className="px-3 py-4 text-center text-sm text-slate-400">No airports found</li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
