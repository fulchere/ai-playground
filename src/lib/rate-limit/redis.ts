/**
 * Shared IP rate limiting via Upstash Redis REST API.
 * Falls back to in-memory when Upstash is not configured (local dev).
 */

type MemoryEntry = { count: number; resetAt: number };
const memoryBuckets = new Map<string, MemoryEntry>();

function isUpstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

async function upstashIncr(key: string, windowSec: number): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL!.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, windowSec, "NX"],
    ]),
  });
  if (!res.ok) throw new Error("Upstash rate limit failed");
  const data = (await res.json()) as { result: unknown }[];
  const count = data[0]?.result;
  return typeof count === "number" ? count : Number(count);
}

function memoryIncr(key: string, windowMs: number): number {
  const now = Date.now();
  const entry = memoryBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return 1;
  }
  entry.count++;
  return entry.count;
}

export async function checkIpRateLimit(
  bucket: string,
  ip: string,
  limit: number,
  windowSec: number,
): Promise<{ allowed: boolean; count: number }> {
  const normalizedIp = ip || "unknown";
  const key = `rl:${bucket}:${normalizedIp}`;

  if (isUpstashConfigured()) {
    try {
      const count = await upstashIncr(key, windowSec);
      return { allowed: count <= limit, count };
    } catch {
      // fall through to memory
    }
  }

  const count = memoryIncr(key, windowSec * 1000);
  return { allowed: count <= limit, count };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
