export function requestId(_req, res, next) {
  res.setHeader('X-Request-ID', res.getHeader('X-Request-ID') || crypto.randomUUID());
  next();
}

export default { requestId };
