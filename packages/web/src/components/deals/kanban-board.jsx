import KanbanColumn from './kanban-column.jsx';
import { dealsApi } from '../../api/deals';
import { leadsApi } from '../../api/leads';
import { PIPELINE_STAGES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { useState, useEffect } from 'react';

export default function KanbanBoard({ className }) {
  const [deals, setDeals] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [dealsRes, pipeRes, leadsRes] = await Promise.all([
        dealsApi.list(),
        dealsApi.pipeline(),
        leadsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      ]);
      const leadsList = Array.isArray(leadsRes.data)
        ? leadsRes.data
        : leadsRes.data?.leads || [];
      const leadNameById = new Map(leadsList.map((l) => [l.id, l.name]));
      const enrichedDeals = (dealsRes.data || []).map((d) => ({
        ...d,
        leadName: d.leadName || d.lead_name || leadNameById.get(d.lead_id) || d.lead_id,
      }));
      setDeals(enrichedDeals);
      setPipeline(pipeRes.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load pipeline.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMoveStage(deal, direction) {
    const currentIndex = PIPELINE_STAGES.findIndex(
      (s) => s.id === String(deal.stage || '').toLowerCase()
    );
    const targetStage = PIPELINE_STAGES[currentIndex + direction];
    if (!targetStage) return;

    const previousDeals = deals;
    setDeals((prev) =>
      prev.map((d) => (d.id === deal.id ? { ...d, stage: targetStage.label } : d))
    );

    try {
      await dealsApi.update(deal.id, { stage: targetStage.label });
      const pipeRes = await dealsApi.pipeline();
      setPipeline(pipeRes.data);
    } catch (err) {
      setDeals(previousDeals);
      setError(err.message || 'Failed to update deal stage.');
    }
  }

  const dealsByStage = {};
  PIPELINE_STAGES.forEach((s) => { dealsByStage[s.id] = []; });
  deals.forEach((d) => {
    const key = String(d.stage || '').toLowerCase();
    if (!dealsByStage[key]) dealsByStage[key] = [];
    dealsByStage[key].push(d);
  });

  const stageTotals = {};
  pipeline.forEach((p) => {
    const key = String(p.stage || '').toLowerCase();
    stageTotals[key] = { count: Number(p.deal_count), total: Number(p.total_value || 0) };
  });

  const grandTotal = pipeline.reduce((sum, p) => sum + Number(p.total_value || 0), 0);
  const totalDealsCount = deals.length;
  const openDealsCount = deals.filter(
    (d) => !['won', 'lost'].includes(String(d.stage || '').toLowerCase())
  ).length;
  const wonValue = stageTotals.won?.total || 0;
  const winRate = totalDealsCount > 0
    ? Math.round(((stageTotals.won?.count || 0) / totalDealsCount) * 100)
    : 0;

  if (loading) {
    return (
      <div role="status" className="max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-3 text-muted">
        <div className="w-6 h-6 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        <span>Loading pipeline…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
        <p className="text-rose-800">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={cn('w-full pb-10', className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-muted">Hover any deal card to move it across stages. Changes save automatically.</p>
        </div>
        <button
          type="button"
          onClick={() => window.alert('Add deal form coming soon.')}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition"
        >
          Add Deal
        </button>
      </div>

      {/* 4 Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Total Pipeline</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            ${grandTotal.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Open Deals</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{openDealsCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Won Value</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            ${wonValue.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Win Rate</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--accent)] tabular-nums">{winRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
        {PIPELINE_STAGES.map((stage, index) => (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            deals={dealsByStage[stage.id] || []}
            canMovePrev={index > 0}
            canMoveNext={index < PIPELINE_STAGES.length - 1}
            prevStageLabel={index > 0 ? PIPELINE_STAGES[index - 1].label : ''}
            nextStageLabel={index < PIPELINE_STAGES.length - 1 ? PIPELINE_STAGES[index + 1].label : ''}
            onMoveStage={handleMoveStage}
          />
        ))}
      </div>
    </div>
  );
}
