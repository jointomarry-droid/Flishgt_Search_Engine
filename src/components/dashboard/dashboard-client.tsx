"use client";

import { useState } from "react";
import type { Favorite, PriceAlert, SearchHistory, Trip } from "@prisma/client";
import { Badge, Button, Card, Input } from "@/components/ui";
import { getAirport } from "@/lib/constants";
import { formatDateShort, relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LOCALES } from "@/lib/i18n";
import { SUPPORTED_CURRENCIES } from "@/lib/constants";

export interface DashboardLabels {
  title: string;
  welcome: string;
  subtitle: string;
  statSearches: string;
  statTrips: string;
  statFavorites: string;
  statAlerts: string;
  searchHistory: string;
  trips: string;
  favorites: string;
  alerts: string;
  noData: string;
  createTrip: string;
  delete: string;
  emptyHistory: string;
  emptyTrips: string;
  emptyFavorites: string;
  emptyAlerts: string;
  accountTitle: string;
  accountLocale: string;
  accountCurrency: string;
  accountRole: string;
  memberSince: string;
  save: string;
  saved: string;
  signOut: string;
  active: string;
  from: string;
  to: string;
}

interface DashboardUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  locale: string;
  currency: string;
  createdAt: Date;
}

export function DashboardClient({
  user,
  labels,
  searchHistory,
  trips,
  favorites,
  alerts,
  locale,
}: {
  user: DashboardUser | null;
  labels: DashboardLabels;
  searchHistory: SearchHistory[];
  trips: Trip[];
  favorites: Favorite[];
  alerts: PriceAlert[];
  locale: string;
}) {
  const [tab, setTab] = useState<"overview" | "trips" | "favorites" | "alerts" | "account">("overview");
  const [tripModal, setTripModal] = useState(false);
  const [savedPrefs, setSavedPrefs] = useState(false);

  const stats = [
    { label: labels.statSearches, value: searchHistory.length, tone: "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" },
    { label: labels.statTrips, value: trips.length, tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" },
    { label: labels.statFavorites, value: favorites.length, tone: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" },
    { label: labels.statAlerts, value: alerts.length, tone: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300" },
  ];

  const tabs = [
    { id: "overview" as const, label: labels.searchHistory },
    { id: "trips" as const, label: labels.trips },
    { id: "favorites" as const, label: labels.favorites },
    { id: "alerts" as const, label: labels.alerts },
    { id: "account" as const, label: labels.accountTitle },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {user?.name ? labels.welcome.replace("{name}", user.name) : labels.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{labels.subtitle}</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className={cn("mb-2 inline-flex rounded-lg px-2.5 py-1 text-xs font-bold", s.tone)}>{s.label}</div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-px dark:border-slate-800">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === tb.id
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <HistoryList history={searchHistory} labels={labels} locale={locale} />}
      {tab === "trips" && (
        <TripsPanel
          trips={trips}
          labels={labels}
          locale={locale}
          open={tripModal}
          onOpen={() => setTripModal(true)}
          onClose={() => setTripModal(false)}
        />
      )}
      {tab === "favorites" && <FavoritesPanel favorites={favorites} labels={labels} locale={locale} />}
      {tab === "alerts" && <AlertsPanel alerts={alerts} labels={labels} locale={locale} />}
      {tab === "account" && (
        <AccountPanel
          user={user}
          labels={labels}
          saved={savedPrefs}
          onSaved={() => {
            setSavedPrefs(true);
            setTimeout(() => setSavedPrefs(false), 2500);
          }}
        />
      )}
    </div>
  );
}

function HistoryList({ history, labels, locale }: { history: SearchHistory[]; labels: DashboardLabels; locale: string }) {
  if (history.length === 0) return <EmptyState message={labels.emptyHistory} />;
  return (
    <div className="space-y-2">
      {history.map((h) => (
        <a
          key={h.id}
          href={`/flights?trip=${h.tripType}&origin=${h.origin}&destination=${h.destination}&date=${h.departDate}${h.returnDate ? `&returnDate=${h.returnDate}` : ""}&passengers=${h.passengers}&cabin=${h.cabinClass}`}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
              {h.origin}→{h.destination}
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {getAirport(h.origin)?.city ?? h.origin} → {getAirport(h.destination)?.city ?? h.destination}
              </p>
              <p className="text-xs text-slate-400">
                {formatDateShort(h.departDate, locale)}
                {h.returnDate ? ` → ${formatDateShort(h.returnDate, locale)}` : ""} · {h.passengers} pax · {h.cabinClass}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {h.results !== null && <Badge>{h.results} offers</Badge>}
            <span className="text-xs text-slate-400">{relativeTime(h.createdAt)}</span>
          </div>
        </a>
      ))}
    </div>
  );
}

function TripsPanel({
  trips,
  labels,
  locale,
  open,
  onOpen,
  onClose,
}: {
  trips: Trip[];
  labels: DashboardLabels;
  locale: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [saving, setSaving] = useState(false);

  const create = async () => {
    if (!name || !origin || !destination) return;
    setSaving(true);
    await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, origin, destination, departDate: departDate || null, returnDate: returnDate || null }),
    });
    setSaving(false);
    window.location.reload();
  };

  const remove = async (id: string) => {
    await fetch(`/api/trips?id=${id}`, { method: "DELETE" });
    window.location.reload();
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{trips.length} trips</p>
        <Button onClick={onOpen}>{labels.createTrip}</Button>
      </div>

      {open && (
        <Card className="mb-6 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Trip name" />
            <div className="flex gap-2">
              <Input value={origin} onChange={(e) => setOrigin(e.target.value.toUpperCase())} placeholder={labels.from} maxLength={3} />
              <Input value={destination} onChange={(e) => setDestination(e.target.value.toUpperCase())} placeholder={labels.to} maxLength={3} />
            </div>
            <Input type="date" value={departDate} onChange={(e) => setDepartDate(e.target.value)} />
            <Input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={create} loading={saving}>{labels.save}</Button>
            <Button variant="outline" onClick={onClose}>{labels.noData === labels.noData ? "Cancel" : "Cancel"}</Button>
          </div>
        </Card>
      )}

      {trips.length === 0 && !open ? (
        <EmptyState message={labels.emptyTrips} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <Card key={trip.id} className="p-4">
              <div className="mb-2 flex items-start justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white">{trip.name}</h3>
                <button
                  onClick={() => remove(trip.id)}
                  className="text-xs font-semibold text-red-500 hover:underline"
                >
                  {labels.delete}
                </button>
              </div>
              <p className="text-sm font-semibold text-brand-600">
                {trip.origin} → {trip.destination}
              </p>
              {(trip.departDate || trip.returnDate) && (
                <p className="mt-1 text-xs text-slate-400">
                  {trip.departDate ? formatDateShort(trip.departDate, locale) : ""}
                  {trip.returnDate ? ` → ${formatDateShort(trip.returnDate, locale)}` : ""}
                </p>
              )}
              <a
                href={`/flights?trip=${trip.returnDate ? "round_trip" : "one_way"}&origin=${trip.origin}&destination=${trip.destination}&date=${trip.departDate ?? ""}${trip.returnDate ? `&returnDate=${trip.returnDate}` : ""}&passengers=1&cabin=economy`}
                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Search flights
              </a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function FavoritesPanel({ favorites, labels, locale }: { favorites: Favorite[]; labels: DashboardLabels; locale: string }) {
  const remove = async (id: string) => {
    await fetch("/api/favorites", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offerId: id }),
    });
    window.location.reload();
  };

  if (favorites.length === 0) return <EmptyState message={labels.emptyFavorites} />;

  return (
    <div className="space-y-2">
      {favorites.map((f) => (
        <div
          key={f.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-500 dark:bg-amber-950/40">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {f.fromCode} → {f.toCode}
              </p>
              <p className="text-xs text-slate-400">
                {f.airline ?? "Flight"} {f.departAt ? `· ${formatDateShort(f.departAt.toISOString(), locale)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-bold text-slate-900 dark:text-white">
              {f.currency} {f.price?.toLocaleString()}
            </p>
            <button onClick={() => remove(f.offerId)} className="text-xs font-semibold text-red-500 hover:underline">
              {labels.delete}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function AlertsPanel({ alerts, labels, locale }: { alerts: PriceAlert[]; labels: DashboardLabels; locale: string }) {
  const [maxPrice, setMaxPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const create = async () => {
    if (!maxPrice || !alerts[0]) return;
    const base = alerts[0];
    setSaving(true);
    await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: base.origin,
        destination: base.destination,
        departDate: base.departDate,
        returnDate: base.returnDate,
        maxPrice: Number(maxPrice),
        currency: base.currency,
      }),
    });
    setSaving(false);
    window.location.reload();
  };

  const remove = async (id: string) => {
    await fetch(`/api/alerts?id=${id}`, { method: "DELETE" });
    window.location.reload();
  };

  if (alerts.length === 0) return <EmptyState message={labels.emptyAlerts} />;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-500 dark:bg-sky-950/40">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {getAirport(alert.origin)?.city ?? alert.origin} → {getAirport(alert.destination)?.city ?? alert.destination}
              </p>
              <p className="text-xs text-slate-400">
                {alert.departDate ? formatDateShort(alert.departDate, locale) : "Flexible dates"}
                {alert.returnDate ? ` → ${formatDateShort(alert.returnDate, locale)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge tone="green">{labels.active}</Badge>
            <span className="font-bold text-slate-900 dark:text-white">
              ≤ {alert.currency} {alert.maxPrice.toLocaleString()}
            </span>
            <button onClick={() => remove(alert.id)} className="text-xs font-semibold text-red-500 hover:underline">
              {labels.delete}
            </button>
          </div>
        </div>
      ))}

      <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
        <div>
          <label className="mb-1 block text-xs text-slate-400">{labels.statAlerts}</label>
          <Input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder={`Target ${alerts[0].currency}`} type="number" />
        </div>
        <Button onClick={create} loading={saving} variant="outline">
          {labels.save}
        </Button>
      </div>
    </div>
  );
}

function AccountPanel({
  user,
  labels,
  saved,
  onSaved,
}: {
  user: DashboardUser | null;
  labels: DashboardLabels;
  saved: boolean;
  onSaved: () => void;
}) {
  const [locale, setLocale] = useState(user?.locale ?? "en");
  const [currency, setCurrency] = useState(user?.currency ?? "USD");

  const save = async () => {
    await fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale, currency }),
    });
    onSaved();
  };

  return (
    <div className="max-w-lg space-y-5">
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">{labels.accountTitle}</h2>
        <div className="space-y-3 text-sm">
          <p className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
            <span className="text-slate-400">Email</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">{user?.email}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
            <span className="text-slate-400">{labels.accountRole}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">{user?.role}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400">{labels.memberSince}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {user ? new Date(user.createdAt).toLocaleDateString() : "—"}
            </span>
          </p>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">{labels.accountTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm text-slate-500">{labels.accountLocale}</label>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-500">{labels.accountCurrency}</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button onClick={save}>{saved ? labels.saved : labels.save}</Button>
          {saved && <Badge tone="green">{labels.saved}</Badge>}
        </div>
      </Card>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
}
