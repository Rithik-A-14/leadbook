const DEFAULT_TTL_MS = 5 * 60 * 1000;

/**
 * Caches successful POST responses by (auth-scoped key + route + Idempotency-Key)
 * so client retries with the same Idempotency-Key never create duplicate records.
 */
export function idempotency(ttlMs = DEFAULT_TTL_MS) {
  const cache = new Map();

  return function idempotencyMiddleware(req, res, next) {
    if (req.method !== 'POST') return next();
    const key = req.get('Idempotency-Key');
    if (!key || typeof key !== 'string' || key.length > 128) return next();

    const scope = req.get('Authorization') || req.ip || 'anon';
    const cacheKey = `${scope}:${req.originalUrl}:${key}`;
    const existing = cache.get(cacheKey);
    if (existing && existing.expiresAt > Date.now()) {
      res.set('Idempotent-Replayed', 'true');
      return res.status(existing.status).json(existing.body);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(cacheKey, {
          status: res.statusCode,
          body,
          expiresAt: Date.now() + ttlMs,
        });
      }
      return originalJson(body);
    };

    return next();
  };
}
