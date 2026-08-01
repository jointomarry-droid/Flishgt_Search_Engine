import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://skymeta.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date();
  const dates: string[] = [];
  for (let i = 7; i <= 49; i += 7) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: today, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/deals`, lastModified: today, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/status`, lastModified: today, changeFrequency: "weekly", priority: 0.6 },
  ];

  // Popular route pages (JFK hub → top destinations) for SEO.
  const hub = "JFK";
  const popular = ["LHR", "CDG", "DXB", "HND", "SIN", "SYD", "BCN", "LAX", "FCO", "MAD", "AMS", "FRA", "ICN", "BKK"];
  const routeRoutes: MetadataRoute.Sitemap = popular.map((code) => {
    const date = dates[0];
    return {
      url: `${siteUrl}/flights?trip=round_trip&origin=${hub}&destination=${code}&date=${date}&returnDate=${dates[3]}&passengers=1&cabin=economy`,
      lastModified: today,
      changeFrequency: "daily",
      priority: 0.8,
    };
  });

  return [...staticRoutes, ...routeRoutes];
}
