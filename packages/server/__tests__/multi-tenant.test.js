import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, afterEach, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';

// Test-only env (also set in __tests__/_setup.js via setupFiles).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.GEMINI_API_KEY = 'test-gemini-key';

const USER_A = 'user-a';
const USER_B = 'user-b';

// Mock the pg pool so no real database is needed.
// vi.hoisted ensures `query` is available inside the vi.mock factory.
const query = vi.hoisted(() => vi.fn());
vi.mock('../src/config/db.js', () => ({
  pool: {
    query,
    connect: vi.fn().mockResolvedValue({ query, release: vi.fn() }),
    on: vi.fn(),
    end: vi.fn(),
  },
}));

// Mock bcryptjs so auth routes don't need real hashing.
vi.mock('bcryptjs', () => {
  const hash = vi.fn().mockResolvedValue('hashed_password');
  const compare = vi.fn().mockResolvedValue(true);
  return { default: { hash, compare }, hash, compare };
});

// Import all service functions at top level (mocks are hoisted).
import {
  listLeads, createLead, getLead, updateLead, deleteLead,
  bulkDeleteLeads, exportLeadsCsv,
} from '../src/modules/leads/leads.service.js';
import {
  listContacts, createContact, getContact, updateContact, deleteContact,
} from '../src/modules/contacts/contacts.service.js';
import {
  listTasks, createTask, updateTask, deleteTask, getTaskStats,
} from '../src/modules/tasks/tasks.service.js';
import {
  listDeals, createDeal, updateDeal, getPipeline, reorderDeals,
} from '../src/modules/deals/deals.service.js';
import {
  listNotes, createNote, getNote, updateNote, deleteNote,
} from '../src/modules/notes/notes.service.js';
import { getLeadSummary } from '../src/modules/ai/ai.service.js';
import { generateEmail } from '../src/modules/ai/email-generator.service.js';
import { getSalesInsights } from '../src/modules/ai/sales-insights.service.js';
import { getDashboardStats } from '../src/modules/dashboard/dashboard.service.js';
import { app } from '../src/app.js';

const tokenFor = (userId) => jwt.sign({ userId, email: `${userId}@test.local` }, process.env.JWT_SECRET);
const lastQuery = () => ({ sql: query.mock.calls[query.mock.calls.length - 1]?.[0], params: query.mock.calls[query.mock.calls.length - 1]?.[1] });

const resetMocks = () => query.mockReset();
beforeEach(() => {
  query.mockReset();
  global.fetch = vi.fn();
});
afterEach(() => {
  vi.useRealTimers();
  resetMocks();
});

// ── Leads ──
describe('Multi-tenant: Leads', () => {
  it('listLeads filters by user_id (user A)', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ count: '0' }], rowCount: 1 }) // COUNT
      .mockResolvedValueOnce({ rows: [], rowCount: 0 }); // data
    const result = await listLeads({ userId: USER_A });
    assert.deepEqual(result, { leads: [], total: 0 });
    const { sql, params } = lastQuery();
    assert.ok(sql.includes('WHERE user_id = $1'), `Expected user_id filter in: ${sql}`);
    assert.strictEqual(params[0], USER_A);
  });

  it('listLeads filters by user_id (user B)', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ count: '0' }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const result = await listLeads({ userId: USER_B });
    assert.deepEqual(result, { leads: [], total: 0 });
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_B);
  });

  it('getLead returns 404 for another user\u2019s lead', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    try {
      await getLead({ id: 'lead-from-user-b', userId: USER_A });
      assert.fail('Expected AppError');
    } catch (err) {
      assert.strictEqual(err.statusCode, 404);
      const { params } = lastQuery();
      assert.strictEqual(params[0], 'lead-from-user-b');
      assert.strictEqual(params[1], USER_A);
    }
  });

  it('bulkDeleteLeads filters by user_id', async () => {
    query.mockResolvedValue({ rows: [{ id: 'l1' }], rowCount: 1 });
    const result = await bulkDeleteLeads({ userId: USER_A, ids: ['l1', 'l2'] });
    assert.deepEqual(result, { deleted: 1 });
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('exportLeadsCsv filters by user_id', async () => {
    query.mockResolvedValue({ rows: [] });
    const csv = await exportLeadsCsv({ userId: USER_A });
    assert.ok(csv.includes('Name,Email'));
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('updateLead returns 404 for another user\u2019s lead and references $1', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => updateLead({ id: 'lead-from-user-b', userId: USER_A, name: 'Hijack' }),
      (err) => err.statusCode === 404
    );
    const { sql, params } = lastQuery();
    assert.ok(sql.includes('user_id = $1'), `Expected user_id = $1 in: ${sql}`);
    assert.strictEqual(params[0], USER_A);
    assert.strictEqual(params[params.length - 1], 'lead-from-user-b');
  });

  it('deleteLead returns 404 for another user\u2019s lead', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => deleteLead({ id: 'lead-from-user-b', userId: USER_A }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'lead-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });

  it('listLeads whitelists sort column to prevent SQL injection', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ count: '0' }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 0 });
    await listLeads({ userId: USER_A, sort: 'name; DROP TABLE leads;--' });
    const { sql } = lastQuery();
    assert.ok(sql.includes('ORDER BY created_at DESC'), `Expected safe sort fallback in: ${sql}`);
  });
});

// ── Contacts ──
describe('Multi-tenant: Contacts', () => {
  it('listContacts filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await listContacts({ userId: USER_A });
    assert.deepEqual(result, []);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('getContact returns 404 for another user\u2019s contact', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    try {
      await getContact({ id: 'c-from-user-b', userId: USER_A });
      assert.fail('Expected AppError');
    } catch (err) {
      assert.strictEqual(err.statusCode, 404);
      const { params } = lastQuery();
      assert.strictEqual(params[0], 'c-from-user-b');
      assert.strictEqual(params[1], USER_A);
    }
  });

  it('updateContact returns 404 for another user\u2019s contact and references $1', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => updateContact({ id: 'c-from-user-b', userId: USER_A, name: 'Hijack' }),
      (err) => err.statusCode === 404
    );
    const { sql, params } = lastQuery();
    assert.ok(sql.includes('user_id = $1'), `Expected user_id = $1 in: ${sql}`);
    assert.strictEqual(params[0], USER_A);
    assert.strictEqual(params[params.length - 1], 'c-from-user-b');
  });

  it('deleteContact returns 404 for another user\u2019s contact', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => deleteContact({ id: 'c-from-user-b', userId: USER_A }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'c-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── Tasks ──
describe('Multi-tenant: Tasks', () => {
  it('listTasks filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await listTasks({ userId: USER_A });
    assert.deepEqual(result, []);
    const { sql, params } = lastQuery();
    assert.ok(sql.includes('FROM tasks t'), `Expected table alias in: ${sql}`);
    assert.strictEqual(params[0], USER_A);
  });

  it('getTaskStats filters by user_id', async () => {
    query.mockResolvedValue({ rows: [{ total: '0', completed_count: '0', overdue_count: '0', today_count: '0' }], rowCount: 1 });
    const stats = await getTaskStats({ userId: USER_A });
    assert.deepEqual(stats, { total: 0, completed: 0, overdue: 0, today: 0, progress: 0 });
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('updateTask returns 404 for another user\u2019s task', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => updateTask({ taskId: 't-from-user-b', userId: USER_A, updates: { title: 'Hijack' } }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
    assert.strictEqual(params[params.length - 1], 't-from-user-b');
  });

  it('deleteTask returns 404 for another user\u2019s task', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => deleteTask({ taskId: 't-from-user-b', userId: USER_A }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 't-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── Deals ──
describe('Multi-tenant: Deals', () => {
  it('listDeals filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await listDeals({ userId: USER_A });
    assert.deepEqual(result, []);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('getPipeline filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await getPipeline({ userId: USER_A });
    assert.deepEqual(result, []);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('updateDeal returns 404 for another user\u2019s deal', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => updateDeal({ dealId: 'd-from-user-b', userId: USER_A, stage: 'Won' }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[params.length - 2], 'd-from-user-b');
    assert.strictEqual(params[params.length - 1], USER_A);
  });

  it('reorderDeals filters by user_id', async () => {
    query.mockResolvedValue({});
    const result = await reorderDeals({ userId: USER_A, updates: [{ id: 'd1', order: 1 }] });
    assert.deepEqual(result, { updated: 1 });
    const updateCall = query.mock.calls.find(call => call[0].includes('UPDATE deals SET "order"'));
    assert.ok(updateCall, 'Expected UPDATE deals query');
    assert.strictEqual(updateCall[1][2], USER_A);
  });
});

// ── Notes ──
describe('Multi-tenant: Notes', () => {
  it('listNotes filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await listNotes({ userId: USER_A });
    assert.deepEqual(result, []);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('getNote returns 404 for another user\u2019s note', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    try {
      await getNote({ id: 'n-from-user-b', userId: USER_A });
      assert.fail('Expected AppError');
    } catch (err) {
      assert.strictEqual(err.statusCode, 404);
      const { params } = lastQuery();
      assert.strictEqual(params[0], 'n-from-user-b');
      assert.strictEqual(params[1], USER_A);
    }
  });

  it('createNote inserts with user_id', async () => {
    query.mockResolvedValue({ rows: [{ id: 'n1', user_id: USER_A, content: 'test', pinned: false, created_at: '2026-01-01', updated_at: '2026-01-01' }], rowCount: 1 });
    const note = await createNote({ userId: USER_A, lead_id: 'l1', content: 'Test note' });
    assert.strictEqual(note.user_id, USER_A);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
    assert.strictEqual(params[1], 'l1');
  });

  it('updateNote returns 404 for another user\u2019s note and references $1', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => updateNote({ id: 'n-from-user-b', userId: USER_A, content: 'Hijack' }),
      (err) => err.statusCode === 404
    );
    const { sql, params } = lastQuery();
    assert.ok(sql.includes('user_id = $1'), `Expected user_id = $1 in: ${sql}`);
    assert.strictEqual(params[0], USER_A);
    assert.strictEqual(params[params.length - 1], 'n-from-user-b');
  });

  it('deleteNote returns 404 for another user\u2019s note', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => deleteNote({ id: 'n-from-user-b', userId: USER_A }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'n-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── AI: Lead Summary ──
describe('Multi-tenant: AI Lead Summary', () => {
  it('getLeadSummary returns 404 for another user\u2019s lead', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => getLeadSummary({ userId: USER_A, leadId: 'l-from-user-b' }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'l-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });

  it('getLeadSummary filters by user_id and returns summary for owned lead', async () => {
    query.mockResolvedValue({
      rows: [{ id: 'l-own', name: 'Acme', stage: 'new', priority: 'medium', value: 1000 }],
      rowCount: 1,
    });
    const summaryJson = JSON.stringify({
      summary: 'Test summary',
      riskScore: 42,
      suggestedPriority: 'medium',
      nextBestAction: 'Follow up soon',
    });
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: summaryJson }] } }] }),
    });
    const result = await getLeadSummary({ userId: USER_A, leadId: 'l-own' });
    assert.strictEqual(result.summary, 'Test summary');
    assert.strictEqual(result.riskScore, 42);
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'l-own');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── AI: Email Generator ──
describe('Multi-tenant: AI Email Generator', () => {
  it('generateEmail returns 404 for another user\u2019s lead', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    await assert.rejects(
      () => generateEmail({ userId: USER_A, leadId: 'l-from-user-b', purpose: 'follow_up', tone: 'professional' }),
      (err) => err.statusCode === 404
    );
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'l-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── AI: Sales Insights ──
describe('Multi-tenant: AI Sales Insights', () => {
  it('getSalesInsights filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const insightsJson = JSON.stringify({
      healthScore: 75,
      observations: [{ title: 'Obs', description: 'Desc', severity: 'medium' }],
      recommendations: [{ title: 'Rec', action: 'Act', priority: 'high' }],
    });
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: insightsJson }] } }] }),
    });
    const result = await getSalesInsights({ userId: USER_A });
    assert.ok(result.healthScore >= 0 && result.healthScore <= 100);
    assert.ok(Array.isArray(result.observations));
    assert.ok(Array.isArray(result.recommendations));
    const userAQueries = query.mock.calls.filter((call) => call[1]?.[0] === USER_A);
    assert.strictEqual(userAQueries.length, 3, 'Expected all 3 queries filtered by user A');
  });
});

// ── Dashboard ──
describe('Multi-tenant: Dashboard', () => {
  it('getDashboardStats filters by user_id', async () => {
    query.mockResolvedValue({ rows: [{ total: '0' }], rowCount: 1 });
    const result = await getDashboardStats({ userId: USER_A });
    assert.ok(result.kpis);
    assert.ok(result.pipelineByStage);
    assert.ok(result.leadsBySource);
    assert.ok(result.topDeals);
    assert.ok(result.recentActivity);
    assert.ok(result.wonTrend);
    const userAQueries = query.mock.calls.filter((call) => call[1]?.[0] === USER_A);
    assert.strictEqual(userAQueries.length, 8, 'Expected all 8 dashboard queries filtered by user A');
  });
});

// ── HTTP Route-Level Auth & Multi-Tenant Enforcement ──
describe('Multi-tenant HTTP: 401 unauthenticated on all data endpoints', () => {
  const endpoints = [
    ['get', '/leads'],
    ['post', '/leads'],
    ['get', '/leads/l-1'],
    ['put', '/leads/l-1'],
    ['delete', '/leads/l-1'],
    ['delete', '/leads/bulk'],
    ['get', '/leads/export/csv'],
    ['get', '/contacts'],
    ['post', '/contacts'],
    ['get', '/contacts/c-1'],
    ['put', '/contacts/c-1'],
    ['delete', '/contacts/c-1'],
    ['get', '/deals'],
    ['post', '/deals'],
    ['get', '/deals/pipeline'],
    ['put', '/deals/reorder'],
    ['put', '/deals/d-1'],
    ['get', '/notes'],
    ['post', '/notes'],
    ['get', '/notes/n-1'],
    ['put', '/notes/n-1'],
    ['delete', '/notes/n-1'],
    ['get', '/tasks'],
    ['post', '/tasks'],
    ['get', '/tasks/stats'],
    ['put', '/tasks/t-1'],
    ['delete', '/tasks/t-1'],
    ['get', '/dashboard/stats'],
    ['post', '/ai/lead-summary'],
    ['post', '/ai/email-generator'],
    ['post', '/ai/sales-insights'],
  ];

  for (const [method, path] of endpoints) {
    it(`${method.toUpperCase()} ${path} returns 401 without token`, async () => {
      const res = await request(app)[method](path);
      assert.strictEqual(res.status, 401);
    });
  }
});

describe('Multi-tenant HTTP: req.user.id scoping & 404 cross-tenant', () => {
  const tokenA = tokenFor(USER_A);

  it('GET /leads/:id passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app).get('/leads/l-b').set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('GET /contacts/:id passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app).get('/contacts/c-b').set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('PUT /deals/:id passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app)
      .put('/deals/d-b')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ stage: 'Won' });
    assert.strictEqual(res.status, 404);
    const { params } = lastQuery();
    assert.strictEqual(params[params.length - 1], USER_A);
  });

  it('GET /notes/:id passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app).get('/notes/n-b').set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('DELETE /tasks/:id passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app).delete('/tasks/t-b').set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('GET /dashboard/stats passes req.user.id to all queries', async () => {
    query.mockResolvedValue({ rows: [{ total: '0' }], rowCount: 1 });
    const res = await request(app).get('/dashboard/stats').set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 200);
    assert.ok(query.mock.calls.every((call) => call[1]?.[0] === USER_A));
  });

  it('POST /ai/lead-summary passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app)
      .post('/ai/lead-summary')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ leadId: 'l-b' });
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('POST /ai/email-generator passes req.user.id and returns 404 cross-tenant', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const res = await request(app)
      .post('/ai/email-generator')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ leadId: 'l-b', purpose: 'follow_up', tone: 'professional' });
    assert.strictEqual(res.status, 404);
    assert.strictEqual(lastQuery().params[1], USER_A);
  });

  it('POST /ai/sales-insights passes req.user.id to all queries', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{ text: JSON.stringify({ healthScore: 80, observations: [], recommendations: [] }) }],
          },
        }],
      }),
    });
    const res = await request(app)
      .post('/ai/sales-insights')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.strictEqual(res.status, 200);
    assert.ok(query.mock.calls.every((call) => call[1]?.[0] === USER_A));
  });

  it('POST /ai/lead-summary returns 400 when leadId is missing', async () => {
    const res = await request(app)
      .post('/ai/lead-summary')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});
    assert.strictEqual(res.status, 400);
  });

  it('POST /ai/email-generator returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/ai/email-generator')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ leadId: 'l-1' });
    assert.strictEqual(res.status, 400);
  });

  it('ignores spoofed req.body.userId and id/dealId across controllers', async () => {
    query.mockResolvedValue({ rows: [{ id: 'r-1', user_id: USER_A }], rowCount: 1 });

    await request(app)
      .post('/leads')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Acme', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);

    await request(app)
      .put('/leads/l-own')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Acme2', id: 'l-victim', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);
    assert.strictEqual(lastQuery().params[lastQuery().params.length - 1], 'l-own');

    await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Bob', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);

    await request(app)
      .put('/contacts/c-own')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Bob2', id: 'c-victim', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);
    assert.strictEqual(lastQuery().params[lastQuery().params.length - 1], 'c-own');

    await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ lead_id: 'l-1', content: 'hi', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);

    await request(app)
      .put('/notes/n-own')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ content: 'hi2', id: 'n-victim', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);
    assert.strictEqual(lastQuery().params[lastQuery().params.length - 1], 'n-own');

    await request(app)
      .put('/deals/d-own')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ stage: 'Won', dealId: 'd-victim', userId: USER_B });
    assert.strictEqual(lastQuery().params[lastQuery().params.length - 2], 'd-own');
    assert.strictEqual(lastQuery().params[lastQuery().params.length - 1], USER_A);

    await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ leadId: 'l-1', title: 'Call', userId: USER_B });
    assert.strictEqual(lastQuery().params[0], USER_A);
  });
});
