import type { FlightProvider } from "@/server/providers/types";
import { mockProvider } from "@/server/providers/mock";
import { AmadeusProvider } from "@/server/providers/amadeus";
import { DuffelProvider } from "@/server/providers/duffel";
import { SkyscannerProvider } from "@/server/providers/skyscanner";
import { KiwiProvider } from "@/server/providers/kiwi";

export const providers: FlightProvider[] = [
  new AmadeusProvider(),
  new DuffelProvider(),
  new SkyscannerProvider(),
  new KiwiProvider(),
  mockProvider,
];

export function activeProviders(requested?: string[]): FlightProvider[] {
  const configured = providers.filter((p) => p.available());

  // Honour an explicit provider order from env, then fall back to config order.
  const order = process.env.FLIGHT_PROVIDER_ORDER
    ? process.env.FLIGHT_PROVIDER_ORDER.split(",").map((s) => s.trim())
    : [];

  const requestedSet = requested?.length ? new Set(requested) : null;

  const sorted = [...configured].sort((a, b) => {
    const ai = order.indexOf(a.id);
    const bi = order.indexOf(b.id);
    const ra = ai === -1 ? 999 : ai;
    const rb = bi === -1 ? 999 : bi;
    return ra - rb;
  });

  if (!requestedSet) return sorted;
  return sorted.filter((p) => requestedSet.has(p.id));
}
