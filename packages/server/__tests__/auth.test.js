import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, vi } from 'vitest';
import supertest from 'supertest';

// No real Postgres is available in this environment, so the pg pool and
// bcryptjs are mocked below (task permits "Mock or use real pg pool"). Test
// env vars are set in __tests__/_setup.js (loaded before any module here).

// Mock the pg pool module before the app (which wires db into the service) loads.
vi.mock('../src/config/db.js', () => ({
  pool: { query: vi.fn(), on: vi.fn(), end: vi.fn() },
}));
// Mock bcryptjs so we can assert the salt rounds actually used. A default
// export is provided because auth.service.js imports bcrypt as default.
vi.mock('bcryptjs', () => {
  const hash = vi.fn().mockResolvedValue('hashed_password');
  const compare = vi.fn().mockResolvedValue(true);
  return { default: { hash, compare }, hash, compare };
});

import { pool } from '../src/config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../src/config/env.js';
import { app } from '../src/app.js';

const request = supertest(app);

const resetMocks = () => {
  pool.query.mockReset();
  bcrypt.hash.mockReset();
  bcrypt.compare.mockReset();
};

beforeEach(resetMocks);

describe('POST /auth/register (disabled)', () => {
  it('returns 404 because public account creation is disabled', async () => {
    const res = await request
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'Password123' });

    assert.strictEqual(res.statusCode, 404);
    assert.strictEqual(pool.query.mock.calls.length, 0);
  });
});

describe('POST /auth/login', () => {
  it('returns tokens for valid credentials', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 'user-1', email: 'alice@example.com', password_hash: 'hashed_password' }],
      rowCount: 1,
    });
    bcrypt.compare.mockResolvedValue(true);

    const res = await request
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'Password123' });

    assert.strictEqual(res.statusCode, 200);
    assert.ok(typeof res.body.accessToken === 'string' && res.body.accessToken.length > 0);
    assert.ok(typeof res.body.refreshToken === 'string' && res.body.refreshToken.length > 0);
    assert.deepStrictEqual(res.body.user, { id: 'user-1', email: 'alice@example.com' });

    assert.strictEqual(bcrypt.compare.mock.calls.length, 1);
    assert.strictEqual(bcrypt.compare.mock.calls[0][0], 'Password123');
    assert.strictEqual(bcrypt.compare.mock.calls[0][1], 'hashed_password');
  });

  it('returns 401 for invalid password', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 'user-1', email: 'alice@example.com', password_hash: 'hashed_password' }],
      rowCount: 1,
    });
    bcrypt.compare.mockResolvedValue(false);

    const res = await request
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'wrong' });

    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.error, 'Invalid credentials');
  });

  it('returns 401 for unknown email and does not compare', async () => {
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 }); // SELECT existing -> none

    const res = await request
      .post('/auth/login')
      .send({ email: 'none@example.com', password: 'Password123' });

    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.error, 'Invalid credentials');
    assert.strictEqual(bcrypt.compare.mock.calls.length, 0);
  });

  it('normalizes email (trim, lowercase, NFC) on login', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 'user-1', email: 'café@example.com', password_hash: 'hashed_password' }],
      rowCount: 1,
    });
    bcrypt.compare.mockResolvedValue(true);

    // NFD form of 'é' is 'e\u0301'
    const res = await request
      .post('/auth/login')
      .send({ email: '  Cafe\u0301@EXAMPLE.COM  ', password: 'Password123' });

    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(pool.query.mock.calls[0][1], ['café@example.com']);
  });
});

describe('auth hardening (normalization, password bounds, delete account)', () => {

  it('rejects newPassword outside 8..72 UTF-8 bytes on change-password', async () => {
    const token = jwt.sign({ userId: 'user-1' }, config.jwtSecret, { expiresIn: '15m' });

    const resShort = await request
      .post('/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'OldPassword1', newPassword: 'short' });
    assert.strictEqual(resShort.statusCode, 400);

    const resLong = await request
      .post('/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'OldPassword1', newPassword: 'x'.repeat(73) });
    assert.strictEqual(resLong.statusCode, 400);
    assert.strictEqual(pool.query.mock.calls.length, 0);
  });

  it('DELETE /auth/account requires authentication', async () => {
    const res = await request.delete('/auth/account');
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(pool.query.mock.calls.length, 0);
  });

  it('DELETE /auth/account deletes only the authenticated user with a parameterized query', async () => {
    const token = jwt.sign({ userId: 'user-42' }, config.jwtSecret, { expiresIn: '15m' });
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 });

    const res = await request
      .delete('/auth/account')
      .set('Authorization', `Bearer ${token}`);

    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(res.body, { ok: true });
    assert.strictEqual(pool.query.mock.calls.length, 1);
    assert.strictEqual(pool.query.mock.calls[0][0], 'DELETE FROM users WHERE id = $1');
    assert.deepStrictEqual(pool.query.mock.calls[0][1], ['user-42']);
  });

  it('DELETE /auth/account returns 404 when user does not exist', async () => {
    const token = jwt.sign({ userId: 'missing-user' }, config.jwtSecret, { expiresIn: '15m' });
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const res = await request
      .delete('/auth/account')
      .set('Authorization', `Bearer ${token}`);

    assert.strictEqual(res.statusCode, 404);
  });
});
