import type { Offer, SearchRequest } from "@/types/flight";
import type { FlightProvider } from "@/server/providers/types";
import { apiFetch } from "@/server/providers/http";
import { convertCurrency } from "@/lib/currency";

interface DuffelOrder {
  id: string;
  total_amount: string;
  total_currency: string;
  slices: {
    segments: {
      id: string;
      origin: { iata_code: string };
      destination: { iata_code: string };
      departing_at: string;
      arriving_at: string;
      airline: { iata_code: string; name: string };
      flight_number: string;
      duration: string;
      aircraft?: { name?: string };
      cabin_class?: string;
    }[];
  }[];
  owner: { iata_code: string; name: string };
}

const BASE = process.env.DUFFEL_API_URL ?? "https://api.duffel.com";

export class DuffelProvider implements FlightProvider {
  id = "duffel";
  name = "Duffel";

  available(): boolean {
    return Boolean(process.env.DUFFEL_API_TOKEN);
  }

  async search(query: SearchRequest): Promise<Offer[]> {
    if (!this.available()) return [];

    const data = await apiFetch<{ data: DuffelOrder[] }>(
      `${BASE}/air/offers`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.DUFFEL_API_TOKEN}` },
        body: JSON.stringify({
          data: {
            slices: [
              {
                origin: query.origin,
                destination: query.destination,
                departure_date: query.departDate,
              },
              ...(query.tripType === "round_trip" && query.returnDate
                ? [{ origin: query.destination, destination: query.origin, departure_date: query.returnDate }]
                : []),
            ],
            passengers: [{ type: "adult" }],
            cabin_class: query.cabinClass === "economy" ? "economy" : query.cabinClass,
          },
        }),
      },
    );

    return data.data.map((offer, idx): Offer => {
      const segments = offer.slices.map((slice) =>
        slice.segments.map((seg) => ({
          id: seg.id,
          from: seg.origin.iata_code,
          to: seg.destination.iata_code,
          airline: seg.airline.iata_code,
          flightNumber: `${seg.airline.iata_code}${seg.flight_number}`,
          departure: seg.departing_at,
          arrival: seg.arriving_at,
          durationMinutes: parseInt(seg.duration, 10),
          aircraft: seg.aircraft?.name ?? "Aircraft",
          cabin: query.cabinClass,
        })),
      );
      const totalDuration = segments.reduce(
        (sum, leg) => sum + leg.reduce((s, seg) => s + seg.durationMinutes, 0),
        0,
      );
      const stops = segments.reduce((sum, leg) => sum + Math.max(0, leg.length - 1), 0);
      return {
        id: `duffel-${offer.id}`,
        provider: "duffel",
        source: offer.owner.name,
        price: Math.round(convertCurrency(parseFloat(offer.total_amount), offer.total_currency, query.currency)),
        currency: query.currency,
        cabinClass: query.cabinClass,
        tripType: query.tripType,
        segments,
        totalDurationMinutes: totalDuration,
        stops,
        refundable: false,
        baggage: { carryOn: true, checked: null },
        deepLink: `https://booking.example/redirect/duffel/${offer.id}`,
        score: Math.max(10, 90 - idx * 3),
        fetchedAt: new Date().toISOString(),
      };
    });
  }
}
