import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Demo users
  const passwordHash = await bcrypt.hash("demo1234", 12);

  await prisma.user.upsert({
    where: { email: "demo@skymeta.io" },
    update: {},
    create: {
      name: "Demo Traveler",
      email: "demo@skymeta.io",
      passwordHash,
      locale: "en",
      currency: "USD",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@skymeta.io" },
    update: {},
    create: {
      name: "SkyMeta Admin",
      email: "admin@skymeta.io",
      passwordHash,
      role: "ADMIN",
      locale: "en",
      currency: "USD",
    },
  });

  // Seed partners (airlines & OTAs)
  const partners = [
    { name: "American Airlines", slug: "american-airlines", type: "AIRLINE", baseUrl: "https://www.aa.com", commissionRate: 5 },
    { name: "Delta Air Lines", slug: "delta-air-lines", type: "AIRLINE", baseUrl: "https://www.delta.com", commissionRate: 5 },
    { name: "Emirates", slug: "emirates", type: "AIRLINE", baseUrl: "https://www.emirates.com", commissionRate: 6 },
    { name: "British Airways", slug: "british-airways", type: "AIRLINE", baseUrl: "https://www.britishairways.com", commissionRate: 5 },
    { name: "Booking.com", slug: "booking-com", type: "OTA", baseUrl: "https://www.booking.com", commissionRate: 8 },
    { name: "Expedia", slug: "expedia", type: "OTA", baseUrl: "https://www.expedia.com", commissionRate: 7 },
    { name: "Kiwi.com", slug: "kiwi-com", type: "OTA", baseUrl: "https://www.kiwi.com", commissionRate: 9 },
    { name: "Trip.com", slug: "trip-com", type: "OTA", baseUrl: "https://www.trip.com", commissionRate: 8 },
  ];

  for (const partner of partners) {
    await prisma.partner.upsert({
      where: { slug: partner.slug },
      update: { commissionRate: partner.commissionRate },
      create: partner,
    });
  }

  // Seed a couple of sample deals for CMS content
  const deals = [
    {
      slug: "jfk-london-199",
      title: "New York to London from $199",
      origin: "JFK",
      destination: "LHR",
      price: 199,
      currency: "USD",
      departDate: "2026-08-20",
      returnDate: "2026-08-27",
      airline: "BA",
      seatsLeft: 5,
      blurb: "Popular route — prices dropping",
    },
    {
      slug: "jfk-tokyo-680",
      title: "New York to Tokyo from $680",
      origin: "JFK",
      destination: "NRT",
      price: 680,
      currency: "USD",
      departDate: "2026-09-10",
      returnDate: "2026-09-24",
      airline: "JL",
      seatsLeft: 3,
      blurb: "Best deal this month",
    },
    {
      slug: "jfk-dubai-520",
      title: "New York to Dubai from $520",
      origin: "JFK",
      destination: "DXB",
      price: 520,
      currency: "USD",
      departDate: "2026-10-05",
      returnDate: "2026-10-15",
      airline: "EK",
      seatsLeft: 7,
      blurb: null,
    },
  ];

  for (const deal of deals) {
    await prisma.deal.upsert({
      where: { slug: deal.slug },
      update: { price: deal.price },
      create: deal,
    });
  }

  console.log("Seed complete.");
  console.log("Demo user:  demo@skymeta.io / demo1234");
  console.log("Admin user: admin@skymeta.io / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
