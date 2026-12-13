const stores = new Map();

/**
 * Simple in-memory fixed-window rate limiter per client IP.
 * Protects auth endpoints against brute-force / spam bursts within an instance.
 */
export const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 20 } = {}) => {
  const hits = new Map();
  stores.set(hits, windowMs);

  return (req, res, next) => {
    const now = Date.now();
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      "unknown";

    const entry = hits.get(ip);
    if (!entry || now > entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      if (hits.size > 1000) {
        for (const [key, val] of hits) {
          if (now > val.resetAt) hits.delete(key);
        }
      }
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        message: "Quá nhiều yêu cầu, vui lòng thử lại sau ít phút.",
      });
    }

    next();
  };
};
