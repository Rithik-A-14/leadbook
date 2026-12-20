import { strict as assert } from 'node:assert';
import { describe, it, beforeEach, afterEach, vi } from 'vitest';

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
import { getSalesInsights } from '../src/modules/ai/sales-insights.service.js';
import { getDashboardStats } from '../src/modules/dashboard/dashboard.service.js';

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
});

// ── Tasks ──
describe('Multi-tenant: Tasks', () => {
  it('listTasks filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const result = await listTasks({ userId: USER_A });
    assert.deepEqual(result, []);
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
  });

  it('getTaskStats filters by user_id', async () => {
    query.mockResolvedValue({ rows: [{ total: '0', completed_count: '0', overdue_count: '0', today_count: '0' }], rowCount: 1 });
    const stats = await getTaskStats({ userId: USER_A });
    assert.deepEqual(stats, { total: 0, completed: 0, overdue: 0, today: 0, progress: 0 });
    const { params } = lastQuery();
    assert.strictEqual(params[0], USER_A);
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
});

// ── AI: Lead Summary ──
describe('Multi-tenant: AI Lead Summary', () => {
  it('getLeadSummary filters by user_id', async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });
    const summaryJson = JSON.stringify({
      summary: 'Test summary',
      riskScore: 42,
      suggestedPriority: 'medium',
      nextBestAction: 'Follow up soon'
    });
    const partsItem = { text: summaryJson };
    const parts = [partsItem];
    const content = { parts };
    const candidates = [{ content }];
    const fetchResponse = { candidates };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fetchResponse,
    });
    const result = await getLeadSummary({ userId: USER_A, leadId: 'l-from-user-b' });
    assert.strictEqual(result.summary, 'Test summary');
    assert.strictEqual(result.riskScore, 42);
    const { params } = lastQuery();
    assert.strictEqual(params[0], 'l-from-user-b');
    assert.strictEqual(params[1], USER_A);
  });
});

// ── AI: Sales Insights ──
describe('Multi-tenant: AI Sales Insights', () => {
  it('getSalesInsights filters by user_id', async () => {
    const insightsJson = JSON.stringify({
      healthScore: 75,
      observations: [{ title: 'Obs', description: 'Desc', severity: 'medium' }],
      recommendations: [{ title: 'Rec', action: 'Act', priority: 'high' }]
    });
    const partsItem = { text: insightsJson };
    const parts = [partsItem];
    const content = { parts };
    const candidates = [{ content }];
    const fetchResponse = { candidates };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fetchResponse,
    });
    const result = await getSalesInsights({ userId: USER_A });
    assert.ok(result.healthScore >= 0 && result.healthScore <= 100);
    assert.ok(Array.isArray(result.observations));
    assert.ok(Array.isArray(result.recommendations));
    const userAQueries = query.mock.calls.filter((call) => call[1]?.[0] === USER_A);
    assert.ok(userAQueries.length > 0, 'Expected at least one query filtered by user A');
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
    assert.ok(userAQueries.length > 0, 'Expected at least one query filtered by user A');
  });
});
