import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitHeaders } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  email: z.string().email().max(160),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  const limited = await isRateLimited(request, { max: 10 });
  if (!limited.success) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      rateLimitHeaders(limited, { status: 429 }),
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, rateLimitHeaders(limited, { status: 400 }));
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "exists" }, rateLimitHeaders(limited, { status: 409 }));
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name: name ?? null, email: normalizedEmail, passwordHash },
    select: { id: true, email: true, name: true },
  });

  return NextResponse.json({ user }, rateLimitHeaders(limited, { status: 201 }));
}
