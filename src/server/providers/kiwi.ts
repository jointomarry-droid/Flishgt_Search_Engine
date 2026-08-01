import type { Offer, SearchRequest } from "@/types/flight";
import type { FlightProvider } from "@/server/providers/types";
import { apiFetch } from "@/server/providers/http";
import { convertCurrency } from "@/lib/currency";

interface KiwiRoute {
  id: string;
  flyFrom: string;
  flyTo: string;
  price: number;
  airlines: string[];
  deep_link: string;
  route: {
    flyFrom: string;
    flyTo: string;
    airline: string;
    flight_no: number;
    local_departure: string;
    local_arrival: string;
    utc_departure: string;
    utc_arrival: string;
    equipment?: string;
  }[];
  fly_duration: string;
  return_duration?: string;
}

export class KiwiProvider implements FlightProvider {
  id = "kiwi";
  name = "Kiwi.com";

  available(): boolean {
    return Boolean(process.env.KIWI_API_KEY);
  }

  async search(query: SearchRequest): Promise<Offer[]> {
    if (!this.available()) return [];

    const url = new URL("https://api.skypicker.com/flights");
    url.searchParams.set("fly_from", `city:${query.origin}`);
    url.searchParams.set("fly_to", `city:${query.destination}`);
    url.searchParams.set("date_from", query.departDate);
    url.searchParams.set("date_to", query.departDate);
    url.searchParams.set("curr", query.currency);
    url.searchParams.set("adults", String(query.passengers));
    url.searchParams.set("limit", "30");
    url.searchParams.set("partner", process.env.KIWI_API_KEY ?? "");
    if (query.tripType === "round_trip" && query.returnDate) {
      url.searchParams.set("return_from", query.returnDate ?? "");
      url.searchParams.set("return_to", query.returnDate ?? "");
    }
    if (query.cabinClass !== "economy") url.searchParams.set("selected_cabins", String(query.cabinClass));

    const data = await apiFetch<{ data: KiwiRoute[] }>(url.toString());

    return data.data.map((route, idx): Offer => {
      const flightSegments = route.route.map((r, segIdx) => ({
        id: `${route.id}-${segIdx}`,
        from: r.flyFrom,
        to: r.flyTo,
        airline: r.airline,
        flightNumber: `${r.airline}${r.flight_no}`,
        departure: r.utc_departure,
        arrival: r.utc_arrival,
        durationMinutes: Math.round((new Date(r.utc_arrival).getTime() - new Date(r.utc_departure).getTime()) / 60000),
        aircraft: r.equipment ?? "Aircraft",
        cabin: query.cabinClass,
      }));

      const isReturn = route.return_duration !== undefined && query.tripType === "round_trip";
      const segments = isReturn
        ? [flightSegments.slice(0, Math.ceil(flightSegments.length / 2)), flightSegments.slice(Math.ceil(flightSegments.length / 2))]
        : [flightSegments];

      const totalDuration = segments.reduce(
        (sum, leg) => sum + leg.reduce((s, seg) => s + seg.durationMinutes, 0),
        0,
      );
      const stops = segments.reduce((sum, leg) => sum + Math.max(0, leg.length - 1), 0);

      return {
        id: `kiwi-${route.id}`,
        provider: "kiwi",
        source: "Kiwi.com",
        price: Math.round(convertCurrency(route.price, query.currency, query.currency)),
        currency: query.currency,
        cabinClass: query.cabinClass,
        tripType: query.tripType,
        segments,
        totalDurationMinutes: totalDuration,
        stops,
        refundable: false,
        baggage: { carryOn: true, checked: null },
        deepLink: route.deep_link,
        score: Math.max(10, 90 - idx * 2),
        fetchedAt: new Date().toISOString(),
      };
    });
  }
}
