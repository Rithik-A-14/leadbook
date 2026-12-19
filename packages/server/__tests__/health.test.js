import { strict as assert } from 'node:assert';
import { describe, it } from 'vitest';
import supertest from 'supertest';

// Test env vars (incl. DATABASE_URL/JWT_*) are set in __tests__/_setup.js,
// which runs before this file's imports are evaluated. No real DB connection
// is made for /health.
import { app } from '../src/server.js';

const request = supertest(app);

describe('GET /health', () => {
  it('returns 200 { status: "ok" }', async () => {
    const res = await request.get('/health');
    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(res.body, { status: 'ok' });
  });
});
