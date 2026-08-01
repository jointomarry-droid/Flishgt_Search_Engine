import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { LOCALES } from "@/lib/i18n";
import { SUPPORTED_CURRENCIES } from "@/lib/constants";

const prefsSchema = z.object({
  locale: z.enum(LOCALES.map((l) => l.code) as [string, ...string[]]).optional(),
  currency: z.enum(SUPPORTED_CURRENCIES.map((c) => c.code) as [string, ...string[]]).optional(),
  name: z.string().min(1).max(80).optional(),
});

export async function PATCH(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = prefsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preferences", details: parsed.error.flatten() }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: String(token.id) },
    data: parsed.data,
    select: { id: true, name: true, email: true, locale: true, currency: true, role: true },
  });

  return NextResponse.json({ user });
}
