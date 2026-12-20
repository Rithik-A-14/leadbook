export function rateLimit({ windowMs = 60_000, max = 20, prefix = '' } = {}) {
  const buckets = new Map();

  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const now = Date.now();
    const routeKey = prefix || req.baseUrl || req.path || '';
    const key = `${req.ip || 'unknown'}:${routeKey}`;

    let entry = buckets.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(Math.max(retryAfter, 1)));
      return res.status(429).json({ error: 'Too many requests, please try again later' });
    }

    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) {
        if (now >= v.resetAt) buckets.delete(k);
      }
    }

    return next();
  };
}

export default rateLimit;
