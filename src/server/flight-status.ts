import type { FlightStatus } from "@/types/flight";
import { mulberry32, hashCode } from "@/server/providers/types";
import { getAirline } from "@/lib/constants";

const STATUSES = ["on_time", "on_time", "on_time", "on_time", "delayed", "boarding", "departed", "arrived", "cancelled"] as const;
type Status = (typeof STATUSES)[number];

const AIRPORTS_POOL = ["JFK", "LAX", "LHR", "CDG", "DXB", "SIN", "HKG", "SYD", "FRA", "AMS", "IST", "ORD", "ATL", "DFW", "DEN", "NRT", "ICN", "MIA", "SEA", "BOS"];

export function getFlightStatus(
  airlineCode: string,
  flightNumber: string,
  date = new Date(),
): FlightStatus {
  const seed = hashCode(`${airlineCode}${flightNumber}`);
  const rng = mulberry32(seed);
  const from = AIRPORTS_POOL[Math.floor(rng() * AIRPORTS_POOL.length)];
  let to = AIRPORTS_POOL[Math.floor(rng() * AIRPORTS_POOL.length)];
  while (to === from) to = AIRPORTS_POOL[Math.floor(rng() * AIRPORTS_POOL.length)];

  const status = STATUSES[Math.floor(rng() * STATUSES.length)] as Status;
  const departureHour = 6 + Math.floor(rng() * 14);
  const scheduledDeparture = new Date(date);
  scheduledDeparture.setHours(departureHour, Math.floor(rng() * 4) * 15, 0, 0);

  const duration = 90 + Math.floor(rng() * 720);
  const scheduledArrival = new Date(scheduledDeparture.getTime() + duration * 60000);

  const delayMinutes = status === "delayed" ? 30 + Math.floor(rng() * 120) : 0;
  const estimatedDeparture = new Date(scheduledDeparture.getTime() + delayMinutes * 60000);
  const estimatedArrival = new Date(scheduledArrival.getTime() + delayMinutes * 60000);

  const airlineName = getAirline(airlineCode)?.name ?? airlineCode;

  let progressPercent = 0;
  if (status === "boarding") progressPercent = 8;
  if (status === "departed") progressPercent = 35 + Math.floor(rng() * 40);
  if (status === "arrived") progressPercent = 100;

  const airportTerminals: Record<string, string> = {
    JFK: "Terminal 4",
    LHR: "Terminal 5",
    CDG: "Terminal 2E",
    DXB: "Terminal 3",
    SIN: "Terminal 1",
    FRA: "Terminal 1",
    IST: "Main Terminal",
    ATL: "Concourse E",
    HKG: "Terminal 1",
  };

  return {
    flightNumber: `${airlineCode} ${flightNumber}`,
    airline: airlineName,
    status,
    from,
    to,
    scheduledDeparture: scheduledDeparture.toISOString(),
    estimatedDeparture: estimatedDeparture.toISOString(),
    scheduledArrival: scheduledArrival.toISOString(),
    estimatedArrival: estimatedArrival.toISOString(),
    terminal: airportTerminals[from] ?? `Terminal ${1 + Math.floor(rng() * 5)}`,
    gate: `${String.fromCharCode(65 + Math.floor(rng() * 6))}${1 + Math.floor(rng() * 24)}`,
    baggageBelt: status === "arrived" ? `${String.fromCharCode(65 + Math.floor(rng() * 4))}${1 + Math.floor(rng() * 12)}` : null,
    progressPercent,
    lastUpdated: new Date().toISOString(),
  };
}

export function normalizeFlightNumber(input: string): { airlineCode: string; flightNumber: string } {
  const cleaned = input.trim().toUpperCase().replace(/\s+/g, "");
  const match = cleaned.match(/^([A-Z]{2})(\d+)$/);
  if (match) {
    return { airlineCode: match[1], flightNumber: match[2] };
  }
  // Try 3-letter IATA prefix.
  const match3 = cleaned.match(/^([A-Z]{3})(\d+)$/);
  if (match3) {
    return { airlineCode: match3[1], flightNumber: match3[2] };
  }
  const match2 = cleaned.match(/^([A-Z]{2})\s*(\d+)$/);
  if (match2) {
    return { airlineCode: match2[1], flightNumber: match2[2] };
  }
  throw new Error("Invalid flight number format. Expected e.g. AA123 or BA 456.");
}
