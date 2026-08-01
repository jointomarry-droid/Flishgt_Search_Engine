import { cache } from "@/lib/redis";
import { hashString } from "@/lib/utils";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

const WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW ?? "60", 10);
const DEFAULT_MAX = parseInt(process.env.RATE_LIMIT_MAX ?? "60", 10);

export async function rateLimit(
  identifier: string,
  options?: { max?: number; window?: number },
): Promise<RateLimitResult> {
  const max = options?.max ?? DEFAULT_MAX;
  const window = options?.window ?? WINDOW;
  const key = `rl:${hashString(identifier)}:${Math.floor(Date.now() / (window * 1000))}`;

  const count = await cache.incr(key, window);
  const reset = Math.ceil(Date.now() / (window * 1000)) * window * 1000;

  return {
    success: count <= max,
    limit: max,
    remaining: Math.max(0, max - count),
    reset,
  };
}

export async function isRateLimited(request: Request, opts?: { max?: number }): Promise<RateLimitResult> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const userId = request.headers.get("x-user-id");
  const identifier = userId ? `user:${userId}` : `ip:${ip}`;
  return rateLimit(identifier, opts);
}

export function rateLimitHeaders(result: RateLimitResult, init?: ResponseInit): ResponseInit {
  return {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      "X-RateLimit-Limit": String(result.limit),
      "X-RateLimit-Remaining": String(result.remaining),
      "X-RateLimit-Reset": String(result.reset),
    },
  };
}
