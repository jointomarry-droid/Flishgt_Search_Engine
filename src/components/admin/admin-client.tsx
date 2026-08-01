"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Input } from "@/components/ui";
import { getAirport } from "@/lib/constants";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AdminStats {
  stats: {
    users: number;
    searches: number;
    events: number;
    trips: number;
    favorites: number;
    alerts: number;
    avgPrice: number;
  };
  traffic: { date: string; count: number }[];
  topRoutes: { origin: string; destination: string; count: number }[];
  recentEvents: { id: string; event: string; path: string | null; createdAt: string; locale: string | null }[];
  recentSearches: { id: string; origin: string; destination: string; departDate: string; createdAt: string; results: number | null }[];
  partners: {
    id: string;
    name: string;
    type: string;
    baseUrl: string;
    commissionRate: number;
    active: boolean;
    createdAt: string;
  }[];
}

export interface AdminLabels {
  title: string;
  subtitle: string;
  statUsers: string;
  statSearches: string;
  statEvents: string;
  statAvg: string;
  traffic: string;
  eventsTitle: string;
  partnersTitle: string;
  addPartner: string;
  name: string;
  type: string;
  commission: string;
  active: string;
  noPartners: string;
  topRoutes: string;
  searchesTitle: string;
  save: string;
}

export function AdminClient({ labels }: { labels: AdminLabels }) {
  const [data, setData] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ name: "", type: "OTA", baseUrl: "", commissionRate: "5" });

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then(setData)
      .catch(() => setError("Unable to load admin data"))
      .finally(() => setLoading(false));
  }, []);

  const addPartner = async () => {
    if (!partnerForm.name || !partnerForm.baseUrl) return;
    await fetch("/api/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: partnerForm.name,
        type: partnerForm.type,
        baseUrl: partnerForm.baseUrl,
        commissionRate: Number(partnerForm.commissionRate),
      }),
    });
    setPartnerOpen(false);
    setData(null);
    setLoading(true);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="space-y-4">
          <div className="skeleton h-8 w-56 rounded-lg" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton h-28 rounded-2xl" />
            ))}
          </div>
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-red-500">{error ?? "No data"}</div>;
  }

  const statCards = [
    { label: labels.statUsers, value: data.stats.users, tone: "text-brand-600" },
    { label: labels.statSearches, value: data.stats.searches, tone: "text-emerald-600" },
    { label: labels.statEvents, value: data.stats.events, tone: "text-amber-600" },
    { label: labels.statAvg, value: data.stats.avgPrice ? `$${data.stats.avgPrice}` : "—", tone: "text-sky-600" },
  ];

  const maxTraffic = Math.max(1, ...data.traffic.map((d) => d.count));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{labels.title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{labels.subtitle}</p>
        </div>
        <Button onClick={() => setPartnerOpen((o) => !o)} variant="outline" size="sm">
          {labels.addPartner}
        </Button>
      </div>

      {partnerOpen && (
        <Card className="mb-6 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={partnerForm.name}
              onChange={(e) => setPartnerForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={labels.name}
            />
            <Input
              value={partnerForm.baseUrl}
              onChange={(e) => setPartnerForm((p) => ({ ...p, baseUrl: e.target.value }))}
              placeholder="https://partner.example"
            />
            <select
              value={partnerForm.type}
              onChange={(e) => setPartnerForm((p) => ({ ...p, type: e.target.value }))}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="OTA">OTA</option>
              <option value="AIRLINE">Airline</option>
            </select>
            <Input
              value={partnerForm.commissionRate}
              onChange={(e) => setPartnerForm((p) => ({ ...p, commissionRate: e.target.value }))}
              placeholder={labels.commission}
              type="number"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={addPartner}>{labels.save}</Button>
            <Button variant="outline" onClick={() => setPartnerOpen(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Stat cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className={cn("text-3xl font-extrabold", s.tone)}>{s.value.toLocaleString()}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Traffic chart */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">{labels.traffic}</h2>
          <div className="flex h-40 items-end gap-1">
            {data.traffic.map((d) => (
              <div key={d.date} className="group relative flex-1">
                <div
                  className="w-full rounded-t bg-brand-500 transition-colors group-hover:bg-brand-600"
                  style={{ height: `${Math.max(4, (d.count / maxTraffic) * 100)}%` }}
                />
                <div className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-[10px] text-white group-hover:block">
                  {d.date.slice(5)}: {d.count}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>{data.traffic[0]?.date.slice(5) ?? ""}</span>
            <span>{data.traffic[data.traffic.length - 1]?.date.slice(5) ?? ""}</span>
          </div>
        </Card>

        {/* Top routes */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">{labels.topRoutes}</h2>
          {data.topRoutes.length === 0 ? (
            <p className="text-sm text-slate-400">{labels.noPartners}</p>
          ) : (
            <div className="space-y-2">
              {data.topRoutes.map((route, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {getAirport(route.origin)?.city ?? route.origin} → {getAirport(route.destination)?.city ?? route.destination}
                  </span>
                  <Badge>{route.count} searches</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Recent searches */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">{labels.searchesTitle}</h2>
          <div className="space-y-2">
            {data.recentSearches.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {s.origin} → {s.destination}
                </span>
                <span className="text-xs text-slate-400">{relativeTime(s.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent events */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">{labels.eventsTitle}</h2>
          <div className="space-y-2">
            {data.recentEvents.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{e.event}</span>
                  {e.path && <span className="ml-2 truncate text-xs text-slate-400">{e.path}</span>}
                </div>
                <span className="shrink-0 text-xs text-slate-400">{relativeTime(e.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Partners */}
      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">{labels.partnersTitle}</h2>
        {data.partners.length === 0 ? (
          <p className="text-sm text-slate-400">{labels.noPartners}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
                  <th className="py-2 pr-4">{labels.name}</th>
                  <th className="py-2 pr-4">{labels.type}</th>
                  <th className="py-2 pr-4">{labels.commission}</th>
                  <th className="py-2">{labels.active}</th>
                </tr>
              </thead>
              <tbody>
                {data.partners.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2.5 pr-4 font-medium text-slate-800 dark:text-slate-100">{p.name}</td>
                    <td className="py-2.5 pr-4 text-slate-500">{p.type}</td>
                    <td className="py-2.5 pr-4 text-slate-500">{p.commissionRate}%</td>
                    <td className="py-2.5">
                      <Badge tone={p.active ? "green" : "slate"}>{p.active ? "Yes" : "No"}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
