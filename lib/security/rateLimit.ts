import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { ConfigurationError, isDemoMode, optionalEnv } from "@/lib/config";

let limiter: Ratelimit | null = null;

function getLimiter(): Ratelimit | null {
  const url = optionalEnv("UPSTASH_REDIS_REST_URL");
  const token = optionalEnv("UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) {
    if (isDemoMode()) return null;
    throw new ConfigurationError(
      "Veri Clearance API perimeter requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.",
      ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"].filter((name) => !optionalEnv(name)),
    );
  }
  if (!limiter) {
    limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(30, "1 m"),
      prefix: "veri-clearance",
    });
  }
  return limiter;
}

export async function enforceRateLimit(identifier: string): Promise<{ success: boolean; remaining: number }> {
  const active = getLimiter();
  if (!active) {
    return { success: true, remaining: 30 };
  }
  const result = await active.limit(identifier);
  return { success: result.success, remaining: result.remaining };
}
