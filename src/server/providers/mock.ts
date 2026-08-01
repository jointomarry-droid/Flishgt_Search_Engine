import type { CabinClass, Offer, SearchRequest, Segment } from "@/types/flight";
import { AIRLINES, OTA_PARTNERS, getAirport } from "@/lib/constants";
import { mulberry32, hashCode, pickWeighted, currencyFromRequest } from "@/server/providers/types";
import { convertCurrency } from "@/lib/currency";
import type { FlightProvider } from "@/server/providers/types";

// Rough lat/lon for great-circle distance pricing.
const COORDS: Record<string, [number, number]> = {
  JFK: [40.6413, -73.7781], EWR: [40.6895, -74.1745], LGA: [40.7769, -73.874],
  LAX: [33.9416, -118.4085], SFO: [37.6213, -122.379], OAK: [37.7213, -122.221],
  SJC: [37.3626, -121.929], ORD: [41.9742, -87.9073], MDW: [41.7868, -87.7522],
  ATL: [33.6407, -84.4277], DFW: [32.8998, -97.0403], MIA: [25.7959, -80.287],
  FLL: [26.0742, -80.1506], SEA: [47.4502, -122.3088], BOS: [42.3656, -71.0096],
  DEN: [39.8561, -104.6737], PHX: [33.4342, -112.0116], LAS: [36.084, -115.1537],
  MSP: [44.8848, -93.2223], DTW: [42.2124, -83.3534], PHL: [39.8744, -75.2424],
  IAD: [38.9531, -77.4565], DCA: [38.8521, -77.0402], HNL: [21.3187, -157.9225],
  SAN: [32.7338, -117.1933], LHR: [51.47, -0.4543], LGW: [51.1537, -0.1821],
  STN: [51.885, 0.235], CDG: [49.0097, 2.5479], ORY: [48.7233, 2.3794],
  AMS: [52.3105, 4.7683], FRA: [50.0379, 8.5622], MUC: [48.3538, 11.7861],
  BER: [52.3667, 13.5033], MAD: [40.4983, -3.5676], BCN: [41.2974, 2.0833],
  FCO: [41.8003, 12.2389], MXP: [45.6306, 8.7281], ZRH: [47.4647, 8.5492],
  GVA: [46.2381, 6.109], VIE: [48.1103, 16.5697], DUB: [53.4264, -6.2499],
  CPH: [55.618, 12.6508], ARN: [59.6498, 17.9238], OSL: [60.1939, 11.1004],
  HEL: [60.3172, 24.9633], LIS: [38.7742, -9.1342], ATH: [37.9364, 23.9445],
  IST: [41.2753, 28.7519], WAW: [52.1657, 20.9671], PRG: [50.1008, 14.26],
  BRU: [50.9014, 4.4844], DXB: [25.2532, 55.3657], AUH: [24.433, 54.6511],
  SHJ: [25.3286, 55.5172], DOH: [25.2731, 51.6081], RUH: [24.9576, 46.6988],
  JED: [21.6796, 39.1565], TLV: [32.0114, 34.8867], DEL: [28.5562, 77.1],
  BOM: [19.0896, 72.8656], BLR: [13.1986, 77.7066], HYD: [17.2403, 78.4294],
  MAA: [12.9941, 80.1709], SIN: [1.3644, 103.9915], HKG: [22.308, 113.9185],
  KUL: [2.7456, 101.7099], BKK: [13.69, 100.7501], DMK: [13.9126, 100.6067],
  NRT: [35.772, 140.3929], HND: [35.5494, 139.7798], KIX: [34.4273, 135.2441],
  ICN: [37.4602, 126.4407], GMP: [37.5583, 126.7906], PEK: [40.0799, 116.6031],
  PKX: [39.5098, 116.4105], PVG: [31.1443, 121.8083], SHA: [31.1979, 121.3363],
  CAN: [23.3924, 113.2988], SZX: [22.6393, 113.8108], TPE: [25.0797, 121.2342],
  CGK: [-6.1256, 106.6559], MNL: [14.5086, 121.0198], SGN: [10.8188, 106.652],
  HAN: [21.2212, 105.8072], SYD: [-33.9399, 151.1753], MEL: [-37.6733, 144.8434],
  BNE: [-27.3842, 153.1175], PER: [-31.9403, 115.967], AKL: [-37.0082, 174.785],
  WLG: [-41.3272, 174.8053], CHC: [-43.4894, 172.532], GRU: [-23.4356, -46.4731],
  GIG: [-22.8099, -43.2506], EZE: [-34.8222, -58.5358], SCL: [-33.3928, -70.7858],
  BOG: [4.7016, -74.1469], LIM: [-12.0219, -77.1143], MEX: [19.4361, -99.0719],
  CUN: [21.0365, -86.8771], PTY: [9.0714, -79.3835], YVR: [49.1967, -123.1815],
  YYZ: [43.6777, -79.6248], YUL: [45.4707, -73.7408], CMN: [33.3675, -7.5896],
  CAI: [30.1219, 31.4056], JNB: [-26.1367, 28.2411], CPT: [-33.9648, 18.6017],
  NBO: [-1.3192, 36.9278], LOS: [6.5774, 3.3212], ADD: [8.9779, 38.7993],
  SNA: [33.6757, -117.8682], ONT: [34.056, -117.6012], AVV: [-37.8659, 144.5267],
  CGH: [-23.6261, -46.6564], SDU: [-22.9105, -43.1631], AEP: [-34.5592, -58.4156],
  CIA: [41.7994, 12.5949], BGY: [45.669, 9.7042], SAW: [40.8986, 29.3092],
  DAL: [32.8471, -96.8517],
};

function distanceKm(from: string, to: string): number {
  const a = COORDS[from];
  const b = COORDS[to];
  if (!a || !b) return 1200 + (hashCode(`${from}-${to}`) % 6800);
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

const CABIN_MULTIPLIER: Record<CabinClass, number> = {
  economy: 1,
  premium_economy: 1.7,
  business: 3.2,
  first: 5.2,
};

const CABIN_BASE: Record<CabinClass, number> = {
  economy: 0.055,
  premium_economy: 0.094,
  business: 0.176,
  first: 0.286,
};

// Hub airports used to build connecting itineraries.
const HUBS = ["JFK", "ATL", "ORD", "DFW", "LHR", "CDG", "AMS", "FRA", "DXB", "IST", "SIN", "HKG", "ICN", "GRU"];

interface LegQuery {
  origin: string;
  destination: string;
  date: string;
  cabinClass: CabinClass;
  currency: string;
  passengers: number;
  seed: number;
}

interface LegOption {
  segments: Segment[];
  durationMinutes: number;
  stops: number;
  price: number; // per passenger, in target currency
  refundable: boolean;
}

const AIRCRAFT = ["Airbus A320neo", "Airbus A321neo", "Airbus A330-300", "Airbus A350-900", "Airbus A380", "Boeing 737-800", "Boeing 737 MAX 9", "Boeing 777-300ER", "Boeing 787-9"];

function departureTimes(rng: () => number, count: number): string[] {
  const times: string[] = [];
  const used = new Set<number>();
  while (times.length < count) {
    const hour = 5 + Math.floor(rng() * 18);
    const minute = Math.floor(rng() * 4) * 15;
    if (!used.has(hour)) {
      used.add(hour);
      times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    }
  }
  return times.sort();
}

function generateSegments(
  option: { origin: string; destination: string; date: string; airline: string; departure: string; durationMinutes: number; cabinClass: CabinClass; via?: string },
  index: number,
): Segment[] {
  const { origin, destination, date, airline, departure, durationMinutes, cabinClass, via } = option;
  const dep = new Date(`${date}T${departure}:00`);
  const arr = new Date(dep.getTime() + durationMinutes * 60_000);
  const segment: Segment = {
    id: `${origin}-${destination}-${index}-${airline}-${departure.replace(":", "")}`,
    from: origin,
    to: destination,
    airline,
    flightNumber: `${airline}${100 + Math.floor(hashCode(`${origin}${destination}${date}${departure}`) % 900)}`,
    departure: dep.toISOString(),
    arrival: arr.toISOString(),
    durationMinutes,
    aircraft: AIRCRAFT[Math.floor(hashCode(airline + index) % AIRCRAFT.length)],
    cabin: cabinClass,
    baggage: cabinClass === "economy" ? { carryOn: true, checked: null } : { carryOn: true, checked: 2 },
  };
  if (via) {
    const midPoint = durationMinutes * 0.48;
    const layover = 60 + Math.floor(hashCode(`${origin}${destination}${date}${via}${index}`) % 120);
    const firstArr = new Date(dep.getTime() + midPoint * 60_000);
    const secondDep = new Date(firstArr.getTime() + layover * 60_000);
    const secondArr = new Date(secondDep.getTime() + (durationMinutes - midPoint) * 60_000);
    const first: Segment = {
      ...segment,
      id: `${segment.id}-a`,
      to: via,
      flightNumber: `${airline}${200 + Math.floor(hashCode(segment.id) % 800)}`,
      arrival: firstArr.toISOString(),
      durationMinutes: Math.round(midPoint),
    };
    const second: Segment = {
      ...segment,
      id: `${segment.id}-b`,
      from: via,
      flightNumber: `${airline}${200 + Math.floor(hashCode(segment.id + "x") % 800)}`,
      departure: secondDep.toISOString(),
      arrival: secondArr.toISOString(),
      durationMinutes: Math.round(durationMinutes - midPoint),
    };
    return [first, second];
  }
  return [segment];
}

function generateLeg(query: LegQuery): LegOption[] {
  const { origin, destination, date, cabinClass, currency, passengers, seed } = query;
  const rng = mulberry32(seed);
  const distance = distanceKm(origin, destination);

  // Pick 2-4 airlines that plausibly serve this route.
  const candidates = AIRLINES.filter((a) => hashCode(`${a.code}${origin}${destination}`) % 10 > 3);
  const airlineCount = 2 + Math.floor(rng() * 2);
  const shuffled = [...candidates].sort((a, b) => hashCode(a.code + seed) - hashCode(b.code + seed));
  const carriers = shuffled.slice(0, airlineCount);

  const daysUntil = Math.max(0, Math.floor((new Date(date).getTime() - Date.now()) / 86400000));
  const leadFactor = daysUntil < 7 ? 1.25 : daysUntil < 21 ? 1.05 : daysUntil < 90 ? 1 : 0.9;
  const weekendFactor = [0, 6].includes(new Date(date).getDay()) ? 1.08 : 1;

  const options: LegOption[] = [];

  for (const carrier of carriers) {
    const premium = (hashCode(carrier.code) % 25) / 100 + 0.9; // 0.9 - 1.14
    const directTimes = departureTimes(rng, 1 + Math.floor(rng() * 2));
    const baseDuration = Math.round(distance / 780 * 60) + 45 + Math.floor(rng() * 40);

    directTimes.forEach((departure, i) => {
      const duration = baseDuration + Math.floor(rng() * 60);
      const basePrice =
        distance * CABIN_BASE[cabinClass] * CABIN_MULTIPLIER[cabinClass] * premium * leadFactor * weekendFactor;
      const jitter = 0.94 + rng() * 0.18;
      const price = Math.round((basePrice * jitter) / 5) * 5;
      const segments = generateSegments(
        { origin, destination, date, airline: carrier.code, departure, durationMinutes: duration, cabinClass },
        i,
      );
      options.push({
        segments,
        durationMinutes: duration,
        stops: 0,
        price: Math.max(20, convertCurrency(price, "USD", currency)),
        refundable: rng() > 0.55,
      });
    });

    // Connecting option
    if (distance > 1500 && rng() > 0.35) {
      const via = HUBS[Math.floor(rng() * HUBS.length)];
      if (via !== origin && via !== destination) {
        const firstDur = Math.round(distance * 0.6 / 780 * 60) + 50;
        const totalDur = firstDur + 90 + Math.floor(rng() * 80);
        const departure = departureTimes(rng, 1)[0];
        const price =
          (distance * 0.95) * CABIN_BASE[cabinClass] * CABIN_MULTIPLIER[cabinClass] * premium * leadFactor * weekendFactor;
        const segments = generateSegments(
          { origin, destination, date, airline: carrier.code, departure, durationMinutes: totalDur, cabinClass, via },
          99,
        );
        options.push({
          segments,
          durationMinutes: totalDur,
          stops: 1,
          price: Math.max(20, Math.round(convertCurrency(price * (0.9 + rng() * 0.15), "USD", currency) / 5) * 5),
          refundable: false,
        });
      }
    }
  }

  return options.sort((a, b) => a.price - b.price);
}

function buildOfferId(seedStr: string, legIndex: number): string {
  return `mock-${hashCode(seedStr).toString(36)}-${legIndex}`;
}

function createProviderQuery(query: SearchRequest): LegQuery[] {
  const legs = query.legs?.length
    ? query.legs
    : query.tripType === "round_trip"
      ? [
          { origin: query.origin, destination: query.destination, date: query.departDate },
          { origin: query.destination, destination: query.origin, date: query.returnDate ?? query.departDate },
        ]
      : [{ origin: query.origin, destination: query.destination, date: query.departDate }];

  return legs.map((leg, idx) => ({
    origin: leg.origin,
    destination: leg.destination,
    date: leg.date,
    cabinClass: query.cabinClass,
    currency: query.currency,
    passengers: query.passengers,
    seed: hashCode(`${leg.origin}-${leg.destination}-${leg.date}-${query.cabinClass}-${idx}`),
  }));
}

function mergeOffers(legOptions: LegOption[][], query: SearchRequest): Offer[] {
  const [first, ...rest] = legOptions;
  if (!first) return [];

  // Total price per passenger across legs.
  function totalFor(combo: LegOption[]): number {
    return combo.reduce((sum, o) => sum + o.price, 0);
  }

  const combos: LegOption[][] = [];
  const cross = (lists: LegOption[][], acc: LegOption[] = [], depth = 0) => {
    if (depth === lists.length) {
      combos.push(acc);
      return;
    }
    const limit = depth === 0 ? 8 : 5;
    for (let i = 0; i < Math.min(lists[depth].length, limit); i++) {
      cross(lists, [...acc, lists[depth][i]], depth + 1);
    }
  };
  cross(legOptions);

  const offers: Offer[] = [];
  const providerIndex = hashCode(query.origin + query.destination) % Math.max(1, OTA_PARTNERS.length);
  const cabinLabel = query.cabinClass;

  combos.forEach((combo, idx) => {
    const totalStops = combo.reduce((s, o) => s + o.stops, 0);
    const totalDuration = combo.reduce((s, o) => s + o.durationMinutes, 0);
    const perPassenger = totalFor(combo);
    const total = perPassenger * query.passengers;
    const airline = combo[0].segments[0].airline;
    const partner = OTA_PARTNERS[(providerIndex + idx) % OTA_PARTNERS.length];

    // Quality score: cheaper + faster + fewer stops = higher.
    const priceScore = Math.max(0, 60 - (perPassenger - 80) / 25);
    const durationScore = Math.max(0, 30 - totalDuration / 180);
    const stopScore = Math.max(0, 10 - totalStops * 4);
    const score = Math.min(99, Math.round(priceScore + durationScore + stopScore));

    const segments = combo.map((o) => o.segments);
    const dep = new Date(segments[0][0].departure);

    offers.push({
      id: buildOfferId(`${query.origin}${query.destination}${query.departDate}${idx}${cabinLabel}`, idx),
      provider: "mock",
      source: partner.name,
      price: Math.round(total),
      currency: query.currency,
      cabinClass: cabinLabel,
      tripType: query.tripType,
      segments,
      totalDurationMinutes: totalDuration,
      stops: totalStops,
      refundable: combo.every((o) => o.refundable),
      baggage: combo[0].segments[0].baggage ?? { carryOn: true, checked: null },
      deepLink: `https://www.${partner.slug.toLowerCase().replace(/[^a-z]/g, "")}.example/booking?o=${query.origin}&d=${query.destination}&date=${query.departDate}&price=${Math.round(perPassenger)}`,
      score,
      fetchedAt: new Date().toISOString(),
    });
  });

  return offers;
}

export class MockProvider implements FlightProvider {
  id = "mock";
  name = "SkyMeta Direct";

  available(): boolean {
    return true;
  }

  async search(query: SearchRequest): Promise<Offer[]> {
    // Simulated network latency so the UI can demonstrate streaming.
    await new Promise((resolve) => setTimeout(resolve, 350 + Math.floor(Math.random() * 450)));
    const legQueries = createProviderQuery(query);
    const legOptions = await Promise.all(
      legQueries.map((lq) => Promise.resolve(generateLeg(lq))),
    );
    return mergeOffers(legOptions, query);
  }
}

export const mockProvider = new MockProvider();

export function airportDistance(from: string, to: string): number {
  return distanceKm(from, to);
}

export function isReachable(from: string, to: string): boolean {
  if (!getAirport(from) || !getAirport(to)) return false;
  return true;
}

export { currencyFromRequest };
