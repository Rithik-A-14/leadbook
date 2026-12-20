// Test-only environment variables.
// A separate (fake) DATABASE_URL is used for tests; no real Postgres is
// required because the pg pool (and bcryptjs in auth.test.js) are mocked.
process.env.NODE_ENV = 'test';
process.env.PORT = '0';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/crm_test';
process.env.JWT_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.JWT_ACCESS_EXPIRY = '15m';
process.env.JWT_REFRESH_EXPIRY = '7d';
process.env.BCRYPT_SALT_ROUNDS = '12';
process.env.GEMINI_API_KEY = 'test-gemini-key';
