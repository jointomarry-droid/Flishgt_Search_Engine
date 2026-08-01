import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { cache } from "@/lib/redis";
import { hashString } from "@/lib/utils";

const RATE_LIMIT_WINDOW = 60; // seconds
const RATE_LIMIT_MAX = 120;

const PROTECTED_PATHS = ["/dashboard", "/admin"];

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

async function enforceRateLimit(request: NextRequest): Promise<NextResponse | null> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const key = `proxy-rl:${hashString(ip)}:${Math.floor(Date.now() / (RATE_LIMIT_WINDOW * 1000))}`;
  const count = await cache.incr(key, RATE_LIMIT_WINDOW);
  if (count > RATE_LIMIT_MAX) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429, headers: { "Retry-After": String(RATE_LIMIT_WINDOW) } },
    );
  }
  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const isProtected = PROTECTED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  let response: NextResponse | null = null;

  // 1. Rate limiting for API routes.
  if (isApi) {
    const limited = await enforceRateLimit(request);
    if (limited) return limited;
  }

  // 2. Auth protection for dashboard/admin.
  if (isProtected && request.method === "GET") {
    const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
    if (!token) {
      const signin = new URL("/auth/signin", request.url);
      signin.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signin);
    }
    if (pathname.startsWith("/admin") && token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  response = NextResponse.next();

  // 3. Security headers on document responses.
  if (!isApi) {
    applySecurityHeaders(response);
    response.headers.set("X-DNS-Prefetch-Control", "on");
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets, image optimization
     * and metadata files (favicon, sitemap, robots).
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|icon\\.svg|.*\\.png$|.*\\.svg$).*)",
  ],
};
