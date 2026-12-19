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
import config from '../src/config/env.js';
import { app } from '../src/server.js';

const request = supertest(app);

const resetMocks = () => {
  pool.query.mockReset();
  bcrypt.hash.mockReset();
  bcrypt.compare.mockReset();
};

beforeEach(resetMocks);

describe('POST /auth/register', () => {
  it('creates a user, returns tokens, hashes password, and never returns password_hash', async () => {
    bcrypt.hash.mockResolvedValue('hashed_password');
    pool.query
      .mockResolvedValueOnce({ rows: [], rowCount: 0 }) // SELECT existing -> none
      .mockResolvedValueOnce({
        rows: [{ id: 'user-1', email: 'alice@example.com', created_at: '2026-01-01T00:00:00Z' }],
        rowCount: 1,
      }); // INSERT -> new user

    const res = await request
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'Password123' });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.user.id, 'user-1');
    assert.strictEqual(res.body.user.email, 'alice@example.com');
    assert.ok(typeof res.body.accessToken === 'string' && res.body.accessToken.length > 0);
    assert.ok(typeof res.body.refreshToken === 'string' && res.body.refreshToken.length > 0);
    assert.strictEqual(res.body.password_hash, undefined); // password_hash must not be returned

    // bcrypt salt rounds used correctly (from config, not hardcoded).
    assert.strictEqual(bcrypt.hash.mock.calls.length, 1);
    assert.strictEqual(bcrypt.hash.mock.calls[0][0], 'Password123');
    assert.strictEqual(bcrypt.hash.mock.calls[0][1], config.bcryptSaltRounds);
    assert.strictEqual(config.bcryptSaltRounds, 12);

    // Parameterized queries: placeholders + params array, values never interpolated into SQL.
    const insertCall = pool.query.mock.calls[1];
    assert.ok(insertCall[0].includes('$1') && insertCall[0].includes('$2'));
    assert.deepStrictEqual(insertCall[1], ['alice@example.com', 'hashed_password']);
    assert.ok(!insertCall[0].includes('alice@example.com'));
    assert.ok(!insertCall[0].includes('hashed_password'));
    const selectCall = pool.query.mock.calls[0];
    assert.ok(selectCall[0].includes('$1'));
    assert.deepStrictEqual(selectCall[1], ['alice@example.com']);
    assert.ok(!selectCall[0].includes('alice@example.com'));
  });

  it('returns 409 for a duplicate email and does not hash/insert', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 'existing' }], rowCount: 1 }); // SELECT existing -> found

    const res = await request
      .post('/auth/register')
      .send({ email: 'dup@example.com', password: 'Password123' });

    assert.strictEqual(res.statusCode, 409);
    assert.strictEqual(res.body.error, 'Email already registered');
    assert.strictEqual(bcrypt.hash.mock.calls.length, 0); // no hashing when duplicate
    assert.strictEqual(pool.query.mock.calls.length, 1); // only the SELECT, no INSERT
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
});
