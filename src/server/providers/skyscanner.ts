import type { Offer, SearchRequest } from "@/types/flight";
import type { FlightProvider } from "@/server/providers/types";
import { apiFetch } from "@/server/providers/http";
import { convertCurrency } from "@/lib/currency";

interface SkyscannerLeg {
  duration: number;
  segments: {
    origin: { code: string };
    destination: { code: string };
    departure: string;
    arrival: string;
    carrier: { code: string; name: string };
    flightNumber: string;
    duration: number;
  }[];
  carriers: { code: string; name: string }[];
}

interface SkyscannerItinerary {
  id: string;
  price: { amount: number; unit: string };
  legs: SkyscannerLeg[];
  isSelfTransfer: boolean;
  bookingOptions: { agentName: string; url: string }[];
}

const BASE = process.env.SKYSCANNER_API_URL ?? "https://partners.api.skyscanner.net/apiservices/v3";

export class SkyscannerProvider implements FlightProvider {
  id = "skyscanner";
  name = "Skyscanner";

  available(): boolean {
    return Boolean(process.env.SKYSCANNER_API_KEY);
  }

  async search(query: SearchRequest): Promise<Offer[]> {
    if (!this.available()) return [];

    const body: Record<string, unknown> = {
      queryLegs: [
        {
          originPlaceId: { entityId: query.origin },
          destinationPlaceId: { entityId: query.destination },
          date: { year: parseInt(query.departDate.slice(0, 4)), month: parseInt(query.departDate.slice(5, 7)), day: parseInt(query.departDate.slice(8, 10)) },
        },
      ],
      cabinClass: query.cabinClass.toUpperCase(),
      adults: query.passengers,
    };
    if (query.tripType === "round_trip" && query.returnDate) {
      (body.queryLegs as unknown[]).push({
        originPlaceId: { entityId: query.destination },
        destinationPlaceId: { entityId: query.origin },
        date: { year: parseInt(query.returnDate.slice(0, 4)), month: parseInt(query.returnDate.slice(5, 7)), day: parseInt(query.returnDate.slice(8, 10)) },
      });
    }

    const data = await apiFetch<{ content: { itineraries: SkyscannerItinerary[] } }>(
      `${BASE}/flights/live/search/create`,
      {
        method: "POST",
        headers: {
          "x-api-key": process.env.SKYSCANNER_API_KEY ?? "",
        },
        body: JSON.stringify(body),
      },
    );

    return (data.content.itineraries ?? []).map((it, idx): Offer => {
      const segments = it.legs.map((leg) =>
        leg.segments.map((seg) => ({
          id: `${it.id}-${idx}-${seg.flightNumber}`,
          from: seg.origin.code,
          to: seg.destination.code,
          airline: seg.carrier.code,
          flightNumber: `${seg.carrier.code}${seg.flightNumber}`,
          departure: seg.departure,
          arrival: seg.arrival,
          durationMinutes: seg.duration,
          aircraft: "Aircraft",
          cabin: query.cabinClass,
        })),
      );
      const totalDuration = it.legs.reduce((s, leg) => s + leg.duration, 0);
      const stops = it.legs.reduce((s, leg) => s + Math.max(0, leg.segments.length - 1), 0);
      const agent = it.bookingOptions?.[0]?.agentName ?? "Skyscanner";
      return {
        id: `skyscanner-${it.id}`,
        provider: "skyscanner",
        source: agent,
        price: Math.round(convertCurrency(it.price.amount, it.price.unit, query.currency)),
        currency: query.currency,
        cabinClass: query.cabinClass,
        tripType: query.tripType,
        segments,
        totalDurationMinutes: totalDuration,
        stops,
        refundable: !it.isSelfTransfer,
        baggage: { carryOn: true, checked: null },
        deepLink: it.bookingOptions?.[0]?.url ?? `https://booking.example/redirect/skyscanner/${it.id}`,
        score: Math.max(10, 90 - idx * 2),
        fetchedAt: new Date().toISOString(),
      };
    });
  }
}
