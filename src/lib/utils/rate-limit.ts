type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

// Simple in-memory token bucket: max requests per windowMs per key
export function rateLimit(key: string, max: number, windowMs: number): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  if (bucket.count < max) {
    bucket.count += 1;
    return { allowed: true, retryAfter: 0 };
  }
  const retryAfter = Math.ceil((bucket.reset - now) / 1000);
  return { allowed: false, retryAfter };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}
