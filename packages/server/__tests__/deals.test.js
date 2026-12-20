import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, vi } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

// No real Postgres is available in this environment, so the pg pool is mocked
// below. Test env vars are set in __tests__/_setup.js (loaded before imports).
// pool.connect returns a client whose `query` is the same mock as pool.query,
// so the reorder transaction (BEGIN/UPDATEs/COMMIT) flows through pool.query.
vi.mock('../src/config/db.js', () => {
  const query = vi.fn();
  return {
    pool: {
      query,
      connect: vi.fn().mockResolvedValue({ query, release: vi.fn() }),
      on: vi.fn(),
      end: vi.fn(),
    },
  };
});

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-access-secret';

import { pool } from '../src/config/db.js';
import { app } from '../src/server.js';

const request = supertest(app);

const userId = 'user-1';
const token = jwt.sign(
  { userId, email: 'alice@example.com' },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);
const auth = { Authorization: `Bearer ${token}` };

const resetMocks = () => {
  pool.query.mockReset();
  pool.connect.mockReset();
};
beforeEach(resetMocks);

describe('deals routes (user-scoped, protected)', () => {
  describe('GET /deals', () => {
    it('lists user-scoped deals with a parameterized query', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'd-1',
            user_id: userId,
            lead_id: 'l-1',
            stage: 'New',
            order: 0,
            value: '100.00',
            created_at: '2026-01-01T00:00:00Z',
            updated_at: '2026-01-01T00:00:00Z',
          },
        ],
        rowCount: 1,
      });

      const res = await request.get('/deals').set(auth);

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body[0].stage, 'New');

      const [sql, params] = pool.query.mock.calls[0];
      assert.ok(sql.includes('WHERE user_id = $1'));
      assert.deepStrictEqual(params, [userId]);
    });

    it('returns 401 without a token', async () => {
      const res = await request.get('/deals');
      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /deals', () => {
    it('creates a deal with a parameterized, user-scoped INSERT', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'd-2',
            user_id: userId,
            lead_id: 'l-1',
            stage: 'New',
            order: 0,
            value: '250.00',
            created_at: '2026-01-01T00:00:00Z',
            updated_at: '2026-01-01T00:00:00Z',
          },
        ],
        rowCount: 1,
      });

      const res = await request
        .post('/deals')
        .set(auth)
        .send({ lead_id: 'l-1', stage: 'New', order: 0, value: 250 });

      console.log('DEBUG POST', res.statusCode, JSON.stringify(res.body), 'calls', pool.query.mock.calls.length);
      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.body.id, 'd-2');
      assert.strictEqual(res.body.user_id, userId);

      const [sql, params] = pool.query.mock.calls[0];
      assert.ok(sql.includes('INSERT INTO deals'));
      assert.ok(sql.includes('$1') && sql.includes('$5'));
      assert.deepStrictEqual(params[0], userId);
      assert.ok(!sql.includes("'l-1'"));
      assert.ok(!sql.includes('250'));
    });

    it('returns 400 for an invalid stage', async () => {
      const res = await request
        .post('/deals')
        .set(auth)
        .send({ lead_id: 'l-1', stage: 'Invalid', order: 0, value: 100 });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(pool.query.mock.calls.length, 0);
    });
  });

  describe('PUT /deals/:id', () => {
    it('updates stage and order, scoped to the owning user', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [{ id: 'd-1', user_id: userId, stage: 'Qualified', order: 2 }],
        rowCount: 1,
      });

      const res = await request
        .put('/deals/d-1')
        .set(auth)
        .send({ stage: 'Qualified', order: 2 });

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body.stage, 'Qualified');

      const [sql, params] = pool.query.mock.calls[0];
      assert.ok(sql.includes('UPDATE deals'));
      assert.ok(sql.includes('"order"'));
      assert.ok(sql.includes('WHERE id = $'));
      assert.ok(sql.includes('AND user_id = $'));
      assert.ok(params.includes(userId));
    });

    it('returns 404 when the deal is not found or not owned', async () => {
      pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });

      const res = await request.put('/deals/d-1').set(auth).send({ stage: 'Won' });

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.body.error, 'Deal not found');
    });
  });

  describe('GET /deals/pipeline', () => {
    it('returns per-stage deal counts and value totals for the user', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          { stage: 'New', deal_count: '2', total_value: '500.00' },
          { stage: 'Won', deal_count: '1', total_value: '1000.00' },
        ],
        rowCount: 2,
      });

      const res = await request.get('/deals/pipeline').set(auth);

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body, [
        { stage: 'New', deal_count: '2', total_value: '500.00' },
        { stage: 'Won', deal_count: '1', total_value: '1000.00' },
      ]);

      const [sql, params] = pool.query.mock.calls[0];
      assert.ok(sql.includes('GROUP BY stage'));
      assert.deepStrictEqual(params, [userId]);
    });
  });

  describe('PUT /deals/reorder', () => {
    it('batch updates deal order in a single transaction', async () => {
      pool.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({}) // UPDATE d-1
        .mockResolvedValueOnce({}) // UPDATE d-2
        .mockResolvedValueOnce({}); // COMMIT

      const res = await request
        .put('/deals/reorder')
        .set(auth)
        .send({ updates: [{ id: 'd-1', order: 3 }, { id: 'd-2', order: 4 }] });

      console.log('DEBUG REORDER', res.statusCode, JSON.stringify(res.body), 'connect', pool.connect.mock.calls.length, 'query', pool.query.mock.calls.length);
      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body, { updated: 2 });

      const calls = pool.query.mock.calls;
      assert.strictEqual(calls[0][0], 'BEGIN');
      assert.strictEqual(calls[calls.length - 1][0], 'COMMIT');
      assert.deepStrictEqual(calls[1][1], [3, 'd-1', userId]);
      assert.deepStrictEqual(calls[2][1], [4, 'd-2', userId]);
      assert.strictEqual(pool.connect.mock.calls.length, 1);
    });

    it('returns 400 for an empty updates array', async () => {
      const res = await request
        .put('/deals/reorder')
        .set(auth)
        .send({ updates: [] });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(res.body.error, 'updates must be a non-empty array');
    });
  });
});
