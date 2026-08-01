import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import type { Offer } from "@/types/flight";

export async function GET(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: String(token.id) },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    favorites: favorites.map((f) => ({
      ...f,
      offer: JSON.parse(f.payload) as Offer,
    })),
  });
}

export async function POST(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const limited = await isRateLimited(request, { max: 20 });
  if (!limited.success) {
    return NextResponse.json({ error: "Rate limited" }, rateLimitHeaders(limited, { status: 429 }));
  }

  const body = await request.json().catch(() => null);
  const offer = body?.offer as Offer | undefined;
  if (!offer?.id) {
    return NextResponse.json({ error: "Invalid offer" }, rateLimitHeaders(limited, { status: 400 }));
  }

  const firstSegment = offer.segments[0]?.[0];
  const userId = String(token.id);

  const existing = await prisma.favorite.findUnique({
    where: { userId_offerId: { userId, offerId: offer.id } },
  });
  if (existing) {
    return NextResponse.json({ saved: true }, rateLimitHeaders(limited));
  }

  await prisma.favorite.create({
    data: {
      userId,
      offerId: offer.id,
      airline: firstSegment?.airline ?? null,
      price: offer.price,
      currency: offer.currency,
      fromCode: firstSegment?.from ?? "",
      toCode: firstSegment?.to ?? "",
      departAt: firstSegment ? new Date(firstSegment.departure) : null,
      payload: JSON.stringify(offer),
    },
  });

  return NextResponse.json({ saved: true }, rateLimitHeaders(limited, { status: 201 }));
}

export async function DELETE(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const offerId = body?.offerId as string | undefined;
  if (!offerId) {
    return NextResponse.json({ error: "Invalid offer id" }, { status: 400 });
  }

  await prisma.favorite.deleteMany({
    where: { userId: String(token.id), offerId },
  });

  return NextResponse.json({ deleted: true });
}
