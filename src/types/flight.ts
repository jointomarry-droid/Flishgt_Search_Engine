export type TripType = "one_way" | "round_trip" | "multi_city";
export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export interface Airport {
  code: string;
  city: string;
  name: string;
  country: string;
  timezone: string;
  nearby: string[];
}

export interface Airline {
  code: string;
  name: string;
  logo: string;
  alliance: string | null;
}

export interface Segment {
  id: string;
  from: string;
  to: string;
  airline: string;
  flightNumber: string;
  departure: string; // ISO datetime
  arrival: string; // ISO datetime
  durationMinutes: number;
  aircraft: string;
  cabin: CabinClass;
  baggage?: { carryOn: boolean; checked: number | null };
  operatingAirline?: string;
}

export interface Offer {
  id: string;
  provider: string; // amadeus | duffel | skyscanner | kiwi | mock
  source: string; // partner/OTA label
  price: number;
  currency: string;
  cabinClass: CabinClass;
  tripType: TripType;
  segments: Segment[][]; // array of legs (outbound, return, or multiple)
  totalDurationMinutes: number;
  stops: number;
  refundable: boolean;
  baggage: { carryOn: boolean; checked: number | null };
  deepLink: string; // partner redirect URL
  score: number; // quality score 0-100
  fetchedAt: string;
}

export interface SearchRequest {
  tripType: TripType;
  origin: string;
  destination: string;
  departDate: string; // YYYY-MM-DD
  returnDate?: string | null;
  legs?: { origin: string; destination: string; date: string }[];
  passengers: number;
  cabinClass: CabinClass;
  currency: string;
  flexibleDays?: number;
  nearbyAirports?: boolean;
  stops?: number[]; // allowed stops filter, e.g. [0,1]
  airlines?: string[];
  maxPrice?: number | null;
  providers?: string[];
  nonStop?: boolean;
}

export interface SearchResult {
  query: SearchRequest;
  offers: Offer[];
  meta: {
    cached: boolean;
    provider: string;
    elapsedMs: number;
    currency: string;
    lowest: number | null;
    highest: number | null;
    count: number;
    airports: string[];
    airlines: string[];
  };
}

export interface FlightStatus {
  flightNumber: string;
  airline: string;
  status: "on_time" | "delayed" | "boarding" | "departed" | "arrived" | "cancelled" | "diverted";
  from: string;
  to: string;
  scheduledDeparture: string;
  estimatedDeparture: string;
  scheduledArrival: string;
  estimatedArrival: string;
  terminal: string;
  gate: string;
  baggageBelt: string | null;
  progressPercent: number;
  lastUpdated: string;
}

export interface Deal {
  id: string;
  title: string;
  origin: string;
  destination: string;
  price: number;
  currency: string;
  departDate: string | null;
  returnDate: string | null;
  airline: string | null;
  seatsLeft: number | null;
  blurb: string | null;
  score: number;
  destinations: { code: string; city: string; image: string }[];
}

export interface PricePoint {
  date: string;
  price: number;
}

export interface SuggestResponse {
  suggestions: {
    label: string;
    type: "route" | "airport" | "destination" | "action";
    origin?: string;
    destination?: string;
    query?: string;
  }[];
}
