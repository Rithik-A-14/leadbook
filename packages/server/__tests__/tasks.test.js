import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, afterEach, vi } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

vi.mock('../src/config/db.js', () => ({
  pool: { query: vi.fn(), on: vi.fn(), end: vi.fn() },
}));

import { pool } from '../src/config/db.js';
import { app } from '../src/server.js';

const request = supertest(app);
const userId = 'user-1';
const leadId = 'lead-1';
const token = jwt.sign({ userId, email: 'alice@example.com' }, 'test-access-secret');

const authHeaders = { Authorization: `Bearer ${token}` };

const baseTask = {
  id: 'task-1',
  user_id: userId,
  lead_id: leadId,
  title: 'Follow up with client',
  due_date: '2026-12-18',
  status: 'pending',
  priority: 'high',
  completed: false,
  created_at: '2026-12-17T09:00:00Z',
};

const resetMocks = () => pool.query.mockReset();
beforeEach(resetMocks);
afterEach(() => {
  vi.useRealTimers();
  resetMocks();
});

describe('GET /tasks', () => {
  it('returns 401 without a token', async () => {
    const res = await request.get('/tasks');
    assert.strictEqual(res.statusCode, 401);
  });

  it('lists user-scoped tasks with overdue/today flags and status grouping', async () => {
    vi.setSystemTime(new Date('2026-12-19T12:00:00Z'));

    pool.query.mockResolvedValueOnce({
      rows: [
        { ...baseTask, id: 'task-1', due_date: '2026-12-18', status: 'pending', completed: false },
        { ...baseTask, id: 'task-2', due_date: '2026-12-19', status: 'in_progress', completed: false },
        { ...baseTask, id: 'task-3', due_date: '2026-12-20', status: 'completed', completed: true },
        { ...baseTask, id: 'task-4', due_date: null, status: 'pending', completed: false },
      ],
      rowCount: 4,
    });

    const res = await request.get('/tasks?leadId=lead-1&status=pending').set(authHeaders);

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.tasks.length, 4);

    const call = pool.query.mock.calls[0];
    assert.ok(call[0].includes('WHERE t.user_id = $1'));
    assert.deepStrictEqual(call[1][0], userId);
    assert.ok(call[0].includes('$2'));
    assert.ok(call[0].includes('$3'));
    assert.ok(!call[0].includes(leadId));
    assert.deepStrictEqual(call[1].slice(1), [leadId, 'pending']);

    const byId = Object.fromEntries(res.body.tasks.map((t) => [t.id, t]));
    assert.strictEqual(byId['task-1'].isOverdue, true);
    assert.strictEqual(byId['task-1'].isToday, false);
    assert.strictEqual(byId['task-2'].isOverdue, false);
    assert.strictEqual(byId['task-2'].isToday, true);
    assert.strictEqual(byId['task-3'].isOverdue, false);
    assert.strictEqual(byId['task-3'].isToday, false);
    assert.strictEqual(byId['task-4'].isOverdue, false);
    assert.strictEqual(byId['task-4'].isToday, false);

    assert.ok(Array.isArray(res.body.byStatus.pending));
    assert.ok(Array.isArray(res.body.byStatus.in_progress));
    assert.ok(Array.isArray(res.body.byStatus.completed));
    assert.strictEqual(res.body.byStatus.pending.length, 2);
    assert.strictEqual(res.body.byStatus.completed.length, 1);
    assert.strictEqual(res.body.byStatus.in_progress.length, 1);
  });
});

describe('POST /tasks', () => {
  it('creates a task for the authenticated user and returns 201', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ ...baseTask, id: 'task-new', due_date: '2026-12-20' }],
      rowCount: 1,
    });

    const res = await request
      .post('/tasks')
      .set(authHeaders)
      .send({ leadId, title: 'Follow up with client', due_date: '2026-12-20', status: 'pending', priority: 'high' });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.id, 'task-new');
    assert.strictEqual(res.body.title, 'Follow up with client');

    const call = pool.query.mock.calls[0];
    assert.ok(call[0].includes('INSERT INTO tasks'));
    assert.deepStrictEqual(call[1][0], userId);
    assert.deepStrictEqual(call[1], [userId, leadId, 'Follow up with client', '2026-12-20', 'pending', 'high', false]);
    assert.ok(!call[0].includes('Follow up with client'));
  });

  it('returns 400 for a missing title without touching the DB', async () => {
    const res = await request.post('/tasks').set(authHeaders).send({ leadId });
    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(pool.query.mock.calls.length, 0);
  });

  it('returns 401 without a token', async () => {
    const res = await request.post('/tasks').send({ leadId, title: 'x' });
    assert.strictEqual(res.statusCode, 401);
  });
});

describe('PUT /tasks/:id', () => {
  it('updates a user-owned task and returns 200', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ ...baseTask, id: 'task-1', status: 'completed', completed: true }],
      rowCount: 1,
    });

    const res = await request.put('/tasks/task-1').set(authHeaders).send({ status: 'completed', completed: true });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.status, 'completed');
    assert.strictEqual(res.body.completed, true);

    const call = pool.query.mock.calls[0];
    assert.ok(call[0].includes('UPDATE tasks'));
    assert.ok(call[0].includes('WHERE id = $'));
    assert.ok(call[0].includes('AND user_id = $'));
    assert.deepStrictEqual(call[1][0], userId);
    assert.deepStrictEqual(call[1].at(-1), 'task-1');
  });

  it('returns 404 when the task does not belong to the user', async () => {
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const res = await request.put('/tasks/task-1').set(authHeaders).send({ status: 'completed' });
    assert.strictEqual(res.statusCode, 404);
  });

  it('returns 401 without a token', async () => {
    const res = await request.put('/tasks/task-1').send({ status: 'completed' });
    assert.strictEqual(res.statusCode, 401);
  });
});

describe('DELETE /tasks/:id', () => {
  it('deletes a user-owned task and returns 200', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 'task-1' }], rowCount: 1 });

    const res = await request.delete('/tasks/task-1').set(authHeaders);
    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(res.body, { message: 'Task deleted' });

    const call = pool.query.mock.calls[0];
    assert.ok(call[0].includes('DELETE FROM tasks'));
    assert.ok(call[0].includes('WHERE id = $1 AND user_id = $2'));
    assert.deepStrictEqual(call[1], ['task-1', userId]);
  });

  it('returns 404 when the task does not belong to the user', async () => {
    pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const res = await request.delete('/tasks/task-1').set(authHeaders);
    assert.strictEqual(res.statusCode, 404);
  });

  it('returns 401 without a token', async () => {
    const res = await request.delete('/tasks/task-1');
    assert.strictEqual(res.statusCode, 401);
  });
});

describe('GET /tasks/stats', () => {
  it('returns overdue/today/completed counts and progress %', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ total: '10', completed_count: '4', overdue_count: '2', today_count: '1' }],
      rowCount: 1,
    });

    const res = await request.get('/tasks/stats').set(authHeaders);
    assert.strictEqual(res.statusCode, 200);
    assert.deepStrictEqual(res.body, { total: 10, completed: 4, overdue: 2, today: 1, progress: 40 });

    const call = pool.query.mock.calls[0];
    assert.ok(call[0].includes('FROM tasks'));
    assert.ok(call[0].includes('WHERE user_id = $1'));
    assert.deepStrictEqual(call[1], [userId]);
  });

  it('returns 0% progress when there are no tasks', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ total: '0', completed_count: '0', overdue_count: '0', today_count: '0' }],
      rowCount: 1,
    });

    const res = await request.get('/tasks/stats').set(authHeaders);
    assert.strictEqual(res.body.progress, 0);
    assert.strictEqual(res.body.total, 0);
  });

  it('returns 401 without a token', async () => {
    const res = await request.get('/tasks/stats');
    assert.strictEqual(res.statusCode, 401);
  });
});
