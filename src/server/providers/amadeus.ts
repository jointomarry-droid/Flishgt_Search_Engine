import type { Offer, SearchRequest } from "@/types/flight";
import type { FlightProvider } from "@/server/providers/types";
import { apiFetch } from "@/server/providers/http";
import { convertCurrency } from "@/lib/currency";

interface AmadeusToken {
  access_token: string;
  expires_in: number;
}

interface AmadeusOffer {
  id: string;
  source: string;
  price: { total: string; currency: string };
  itineraries: {
    segments: {
      id: string;
      departure: { iataCode: string; at: string };
      arrival: { iataCode: string; at: string };
      carrierCode: string;
      number: string;
      duration: string;
      aircraft: { code: string };
    }[];
  }[];
  numberOfBookableSeats: number;
  validatingAirlineCodes: string[];
  travelerPricings: {
    fareDetailsBySegment: { cabin: string; includedCheckedBags?: { quantity: number } }[];
  }[];
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
    return cachedToken.token;
  }
  const data = await apiFetch<AmadeusToken>(
    `https://test.api.amadeus.com/v1/security/oauth2/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.AMADEUS_CLIENT_ID ?? "",
        client_secret: process.env.AMADEUS_CLIENT_SECRET ?? "",
      }).toString(),
    },
  );
  cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

function parseDuration(duration: string): number {
  const m = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  const h = m?.[1] ? parseInt(m[1], 10) : 0;
  const min = m?.[2] ? parseInt(m[2], 10) : 0;
  return h * 60 + min;
}

export class AmadeusProvider implements FlightProvider {
  id = "amadeus";
  name = "Amadeus";

  available(): boolean {
    return Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
  }

  async search(query: SearchRequest): Promise<Offer[]> {
    if (!this.available()) return [];
    const token = await getToken();
    const url = new URL("https://test.api.amadeus.com/v2/shopping/flight-offers");
    url.searchParams.set("originLocationCode", query.origin);
    url.searchParams.set("destinationLocationCode", query.destination);
    url.searchParams.set("departureDate", query.departDate);
    url.searchParams.set("adults", String(query.passengers));
    url.searchParams.set("max", "30");
    url.searchParams.set("currencyCode", query.currency);
    if (query.returnDate) url.searchParams.set("returnDate", query.returnDate);
    if (query.cabinClass !== "economy") url.searchParams.set("travelClass", query.cabinClass.toUpperCase());
    if (query.nonStop) url.searchParams.set("nonStop", "true");

    const data = await apiFetch<{ data: AmadeusOffer[] }>(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    return data.data.map((offer, idx): Offer => {
      const segments = offer.itineraries.map((itin) =>
        itin.segments.map((seg, segIdx) => ({
          id: `${offer.id}-${idx}-${segIdx}`,
          from: seg.departure.iataCode,
          to: seg.arrival.iataCode,
          airline: seg.carrierCode,
          flightNumber: `${seg.carrierCode}${seg.number}`,
          departure: seg.departure.at,
          arrival: seg.arrival.at,
          durationMinutes: parseDuration(seg.duration),
          aircraft: seg.aircraft.code,
          cabin: query.cabinClass,
        })),
      );
      const checked = offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.includedCheckedBags?.quantity ?? 0;
      const totalDuration = segments.reduce(
        (sum, leg) => sum + leg.reduce((s, seg) => s + seg.durationMinutes, 0),
        0,
      );
      const stops = segments.reduce((sum, leg) => sum + Math.max(0, leg.length - 1), 0);
      const priceUsd = parseFloat(offer.price.total);
      return {
        id: `amadeus-${offer.id}`,
        provider: "amadeus",
        source: offer.validatingAirlineCodes[0] ?? offer.source,
        price: Math.round(convertCurrency(priceUsd, offer.price.currency, query.currency)),
        currency: query.currency,
        cabinClass: query.cabinClass,
        tripType: query.tripType,
        segments,
        totalDurationMinutes: totalDuration,
        stops,
        refundable: false,
        baggage: { carryOn: true, checked: checked > 0 ? checked : null },
        deepLink: `https://booking.example/redirect/amadeus/${offer.id}`,
        score: Math.max(10, 90 - idx * 4),
        fetchedAt: new Date().toISOString(),
      };
    });
  }
}
