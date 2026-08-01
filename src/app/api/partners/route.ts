import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { slugify } from "@/lib/utils";

const partnerSchema = z.object({
  name: z.string().min(1).max(120),
  type: z.enum(["AIRLINE", "OTA"]),
  logoUrl: z.string().url().optional().nullable(),
  baseUrl: z.string().url(),
  deepLinkTemplate: z.string().optional().nullable(),
  commissionRate: z.coerce.number().min(0).max(100).default(0),
  active: z.boolean().default(true),
});

export async function GET() {
  const partners = await prisma.partner.findMany({ orderBy: { createdAt: "asc" } });
  return NextResponse.json({ partners });
}

export async function POST(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  if (!token?.id || token.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = partnerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid partner", details: parsed.error.flatten() }, { status: 400 });
  }

  const partner = await prisma.partner.create({
    data: {
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      type: parsed.data.type,
      logoUrl: parsed.data.logoUrl,
      baseUrl: parsed.data.baseUrl,
      deepLinkTemplate: parsed.data.deepLinkTemplate,
      commissionRate: parsed.data.commissionRate,
      active: parsed.data.active,
    },
  });

  return NextResponse.json({ partner }, { status: 201 });
}
