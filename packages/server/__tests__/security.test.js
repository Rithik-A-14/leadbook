import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, afterEach, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import express from 'express';
import supertest from 'supertest';

vi.mock('../src/config/db.js', () => ({
  pool: { query: vi.fn(), on: vi.fn(), end: vi.fn() },
}));

vi.mock('../src/services/email.service.js', () => ({
  sendMagicLinkEmail: vi.fn().mockResolvedValue(undefined),
}));

import { pool } from '../src/config/db.js';
import { sendMagicLinkEmail } from '../src/services/email.service.js';
import { requestMagicLink, verifyMagicLink } from '../src/modules/magiclink/magiclink.service.js';
import { rateLimit } from '../src/middleware/rateLimit.js';

const EXPECTED_MESSAGE = 'If that email exists, a magic link has been sent.';

beforeEach(() => {
  pool.query.mockReset();
  sendMagicLinkEmail.mockReset();
  sendMagicLinkEmail.mockResolvedValue(undefined);
});

describe('magiclink security', () => {
  it('returns the same generic message and does not create or email unknown users', async () => {
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const res = await requestMagicLink({ email: '  Unknown@Example.COM ' });

    assert.deepStrictEqual(res, { message: EXPECTED_MESSAGE });
    assert.strictEqual(pool.query.mock.calls.length, 1);
    assert.deepStrictEqual(pool.query.mock.calls[0][1], ['unknown@example.com']);
    assert.strictEqual(sendMagicLinkEmail.mock.calls.length, 0);
  });

  it('returns the same generic message and sends email for existing users', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 'user-1', email: 'alice@example.com' }],
      rowCount: 1,
    });

    const res = await requestMagicLink({ email: 'alice@example.com' });

    assert.deepStrictEqual(res, { message: EXPECTED_MESSAGE });
    assert.strictEqual(sendMagicLinkEmail.mock.calls.length, 1);
    assert.strictEqual(sendMagicLinkEmail.mock.calls[0][0], 'alice@example.com');
  });

  it('accepts HS256 magic-link token and rejects HS384 / none algorithms', async () => {
    const secret = process.env.MAGIC_LINK_SECRET || process.env.JWT_SECRET;

    const hs256 = jwt.sign(
      { userId: 'user-1', email: 'alice@example.com', type: 'magic-link' },
      secret,
      { algorithm: 'HS256', expiresIn: '15m' }
    );
    const ok = await verifyMagicLink({ token: hs256 });
    assert.strictEqual(ok.magicLink, true);
    assert.ok(typeof ok.accessToken === 'string');

    const hs384 = jwt.sign(
      { userId: 'user-1', email: 'alice@example.com', type: 'magic-link' },
      secret,
      { algorithm: 'HS384', expiresIn: '15m' }
    );
    await assert.rejects(() => verifyMagicLink({ token: hs384 }), /Invalid or expired/);

    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({ userId: 'user-1', email: 'alice@example.com', type: 'magic-link' })
    ).toString('base64url');
    await assert.rejects(() => verifyMagicLink({ token: `${header}.${payload}.` }), /Invalid or expired/);
  });
});

describe('rateLimit middleware', () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  it('skips rate limiting when NODE_ENV === test', async () => {
    process.env.NODE_ENV = 'test';
    const testApp = express();
    testApp.use('/limited', rateLimit({ windowMs: 60_000, max: 1, prefix: '/limited' }));
    testApp.get('/limited', (_req, res) => res.status(200).json({ ok: true }));

    const r1 = await supertest(testApp).get('/limited');
    const r2 = await supertest(testApp).get('/limited');
    assert.strictEqual(r1.statusCode, 200);
    assert.strictEqual(r2.statusCode, 200);
  });

  it('returns 429 JSON with Retry-After once limit is exceeded outside test env', async () => {
    process.env.NODE_ENV = 'production';
    const testApp = express();
    testApp.use('/limited', rateLimit({ windowMs: 60_000, max: 2, prefix: '/limited' }));
    testApp.get('/limited', (_req, res) => res.status(200).json({ ok: true }));

    const r1 = await supertest(testApp).get('/limited');
    const r2 = await supertest(testApp).get('/limited');
    const r3 = await supertest(testApp).get('/limited');

    assert.strictEqual(r1.statusCode, 200);
    assert.strictEqual(r2.statusCode, 200);
    assert.strictEqual(r3.statusCode, 429);
    assert.ok(r3.body.error);
    assert.ok(Number(r3.headers['retry-after']) >= 1);
  });
});
