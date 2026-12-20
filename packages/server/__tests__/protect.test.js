import { strict as assert } from 'node:assert';
import { describe, it } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

import express from 'express';
import { protect } from '../src/middleware/auth.js';
import errorHandler from '../src/middleware/errorHandler.js';

// Test-only env. protect() reads process.env.JWT_SECRET at request time.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-access-secret';

// Throwaway app that mounts the real protect() middleware on a dummy route.
// No implementation code is modified; this only exercises the existing middleware.
const app = express();
app.use(express.json());
app.get('/protected', protect, (_req, res) => {
  res.status(200).json({ ok: true, user: _req.user });
});
app.use(errorHandler);

const request = supertest(app);

const validToken = jwt.sign({ userId: 'user-1', email: 'alice@example.com' }, process.env.JWT_SECRET, {
  expiresIn: '15m',
});

describe('protected route (protect middleware)', () => {
  it('returns 401 without a token', async () => {
    const res = await request.get('/protected');
    assert.strictEqual(res.statusCode, 401);
    assert.ok(/not authorized|no token/i.test(res.body.error));
  });

  it('returns 401 with an invalid token', async () => {
    const res = await request.get('/protected').set('Authorization', 'Bearer invalid-token');
    assert.strictEqual(res.statusCode, 401);
    assert.ok(/invalid or expired/i.test(res.body.error));
  });

  it('returns 200 with a valid JWT', async () => {
    const res = await request
      .get('/protected')
      .set('Authorization', `Bearer ${validToken}`);

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.ok, true);
    assert.strictEqual(res.body.user.id, 'user-1');
    assert.strictEqual(res.body.user.email, 'alice@example.com');
  });

  it('rejects a token signed with a disallowed algorithm (HS384)', async () => {
    const hs384Token = jwt.sign(
      { userId: 'user-1', email: 'alice@example.com' },
      process.env.JWT_SECRET,
      { algorithm: 'HS384', expiresIn: '15m' }
    );
    const res = await request
      .get('/protected')
      .set('Authorization', `Bearer ${hs384Token}`);

    assert.strictEqual(res.statusCode, 401);
  });

  it('rejects an unsigned token with alg: none', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ userId: 'user-1', email: 'alice@example.com' })).toString('base64url');
    const noneToken = `${header}.${payload}.`;
    const res = await request
      .get('/protected')
      .set('Authorization', `Bearer ${noneToken}`);

    assert.strictEqual(res.statusCode, 401);
  });
});
