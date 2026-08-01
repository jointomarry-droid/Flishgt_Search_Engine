import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";
import { hashString } from "@/lib/utils";
import { z } from "zod";

const eventSchema = z.object({
  event: z.string().min(1).max(64),
  properties: z.record(z.string(), z.unknown()).optional(),
  path: z.string().max(500).optional(),
  locale: z.string().max(10).optional(),
  currency: z.string().max(5).optional(),
});

export async function POST(request: NextRequest) {
  const limited = await isRateLimited(request, { max: 200 });
  if (!limited.success) {
    return NextResponse.json({ ok: false }, rateLimitHeaders(limited, { status: 429 }));
  }

  const body = await request.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, rateLimitHeaders(limited, { status: 400 }));

  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET }).catch(() => null);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? null;

  await prisma.analyticsEvent.create({
    data: {
      userId: token?.id ? String(token.id) : null,
      event: parsed.data.event,
      properties: parsed.data.properties ? JSON.stringify(parsed.data.properties) : null,
      path: parsed.data.path?.slice(0, 500) ?? null,
      ipHash: ip ? hashString(ip) : null,
      userAgent,
      locale: parsed.data.locale ?? null,
      currency: parsed.data.currency ?? null,
    },
  });

  return NextResponse.json({ ok: true }, rateLimitHeaders(limited, { status: 201 }));
}
