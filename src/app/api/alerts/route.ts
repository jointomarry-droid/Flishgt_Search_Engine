import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { z } from "zod";

const alertSchema = z.object({
  origin: z.string().min(3).max(5),
  destination: z.string().min(3).max(5),
  departDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  maxPrice: z.coerce.number().positive(),
  currency: z.string().min(3).max(3).default("USD"),
});

export async function GET(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const alerts = await prisma.priceAlert.findMany({
    where: { userId: String(token.id) },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ alerts });
}

export async function POST(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limited = await isRateLimited(request, { max: 10 });
  if (!limited.success) {
    return NextResponse.json({ error: "Rate limited" }, rateLimitHeaders(limited, { status: 429 }));
  }

  const body = await request.json().catch(() => null);
  const parsed = alertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid alert", details: parsed.error.flatten() }, rateLimitHeaders(limited, { status: 400 }));
  }

  const alert = await prisma.priceAlert.create({
    data: {
      userId: String(token.id),
      origin: parsed.data.origin.toUpperCase(),
      destination: parsed.data.destination.toUpperCase(),
      departDate: parsed.data.departDate,
      returnDate: parsed.data.returnDate,
      maxPrice: parsed.data.maxPrice,
      currency: parsed.data.currency,
    },
  });

  return NextResponse.json({ alert }, rateLimitHeaders(limited, { status: 201 }));
}

export async function DELETE(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.priceAlert.deleteMany({
    where: { id, userId: String(token.id) },
  });

  return NextResponse.json({ deleted: true });
}
