import type { NextApiRequest } from "next";


export function getClientIp(req: NextApiRequest): string {
  const header = (name: string) => {
    const value = req.headers[name];
    return Array.isArray(value) ? value[0] : value;
  };

  return (
    header("cf-connecting-ip") ||
    header("x-real-ip") ||
    (header("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  );
}

export function createIpRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return function isLimited(ip: string): boolean {
    const now = Date.now();
    const entry = hits.get(ip);
    if (!entry || now > entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return false;
    }
    if (entry.count >= max) return true;
    entry.count++;
    return false;
  };
}
