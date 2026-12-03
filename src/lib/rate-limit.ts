import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";

// All auth limits in one place (see context/features/rate-limiting-spec.md).
// Windows slide, so a blocked caller gets requests back gradually as old
// attempts age out. Identifiers are an IP, or "IP:email" where both apply.
const LIMITS = {
  signIn: { requests: 5, window: "15 m" }, // IP + email
  // Not in the spec: caps one IP trying a password across many emails (audit finding).
  signInIp: { requests: 30, window: "15 m" }, // IP
  register: { requests: 3, window: "1 h" }, // IP
  forgotPassword: { requests: 3, window: "1 h" }, // IP
  resetPassword: { requests: 5, window: "15 m" }, // IP
  resendVerification: { requests: 3, window: "15 m" }, // IP + email
  changePassword: { requests: 5, window: "15 m" }, // user id
} satisfies Record<string, { requests: number; window: Duration }>;

export type RateLimitName = keyof typeof LIMITS;

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  // Unix timestamp in ms when the caller has requests again.
  reset: number;
}

const ALLOWED: RateLimitResult = { success: true, remaining: Infinity, reset: 0 };

let redis: Redis | null | undefined;
const limiters = new Map<RateLimitName, Ratelimit>();

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) {
    console.error("Rate limiting is off: UPSTASH_REDIS_REST_URL/TOKEN are not set");
    redis = null;
  } else {
    redis = new Redis({ url, token });
  }
  return redis;
}

function getLimiter(name: RateLimitName): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;

  let limiter = limiters.get(name);
  if (!limiter) {
    const { requests, window } = LIMITS[name];
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(requests, window),
      // Separate dev and production keys in case they share a Redis database.
      prefix: `devstash:${process.env.NODE_ENV}:ratelimit:${name}`,
    });
    limiters.set(name, limiter);
  }
  return limiter;
}

// Counts one attempt for the identifier. Fails open (allows the request) if Redis
// is unreachable, so an outage doesn't lock everyone out of signing in.
export async function checkRateLimit(
  name: RateLimitName,
  identifier: string,
): Promise<RateLimitResult> {
  const limiter = getLimiter(name);
  if (!limiter) return ALLOWED;
  try {
    const { success, remaining, reset } = await limiter.limit(identifier.toLowerCase());
    return { success, remaining, reset };
  } catch (error) {
    console.error("Rate limit check failed", error);
    return ALLOWED;
  }
}

export function rateLimitKey(ip: string, email: string): string {
  return `${ip}:${email}`;
}

export function retryAfterMinutes(reset: number): number {
  return Math.max(1, Math.ceil((reset - Date.now()) / 60_000));
}

// Clears an identifier's attempts, e.g. after a successful sign-in.
export async function resetRateLimit(name: RateLimitName, identifier: string): Promise<void> {
  try {
    await getLimiter(name)?.resetUsedTokens(identifier.toLowerCase());
  } catch (error) {
    console.error("Rate limit reset failed", error);
  }
}

// Vercel sets x-forwarded-for itself. Outside Vercel a client can send its own
// value, so IP-based limits are only trustworthy behind a proxy that overwrites it.
export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headerList.get("x-real-ip") || "unknown";
}

export function tooManyAttemptsMessage(reset: number): string {
  const minutes = retryAfterMinutes(reset);
  return `Too many attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}
