import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { z } from "zod";

const tripSchema = z.object({
  name: z.string().min(1).max(120),
  origin: z.string().min(3).max(5),
  destination: z.string().min(3).max(5),
  departDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export async function GET(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const trips = await prisma.trip.findMany({
    where: { userId: String(token.id) },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ trips });
}

export async function POST(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = await isRateLimited(request, { max: 20 });
  if (!limited.success) {
    return NextResponse.json({ error: "Rate limited" }, rateLimitHeaders(limited, { status: 429 }));
  }

  const body = await request.json().catch(() => null);
  const parsed = tripSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid trip", details: parsed.error.flatten() }, rateLimitHeaders(limited, { status: 400 }));
  }

  const trip = await prisma.trip.create({
    data: {
      userId: String(token.id),
      name: parsed.data.name,
      origin: parsed.data.origin.toUpperCase(),
      destination: parsed.data.destination.toUpperCase(),
      departDate: parsed.data.departDate,
      returnDate: parsed.data.returnDate,
      notes: parsed.data.notes,
    },
  });

  return NextResponse.json({ trip }, rateLimitHeaders(limited, { status: 201 }));
}

export async function DELETE(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.trip.deleteMany({ where: { id, userId: String(token.id) } });
  return NextResponse.json({ deleted: true });
}
