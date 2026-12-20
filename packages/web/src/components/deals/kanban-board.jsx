import KanbanColumn from './kanban-column.jsx';
import { dealsApi } from '../../api/deals';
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
      const [dealsRes, pipeRes] = await Promise.all([
        dealsApi.list(),
        dealsApi.pipeline(),
      ]);
      setDeals(dealsRes.data);
      setPipeline(pipeRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load pipeline.');
    } finally {
      setLoading(false);
    }
  }

  const dealsByStage = {};
  PIPELINE_STAGES.forEach((s) => { dealsByStage[s.id] = []; });
  deals.forEach((d) => {
    if (!dealsByStage[d.stage]) dealsByStage[d.stage] = [];
    dealsByStage[d.stage].push(d);
  });

  const stageTotals = {};
  pipeline.forEach((p) => {
    stageTotals[p.stage] = { count: Number(p.deal_count), total: Number(p.total_value || 0) };
  });

  const grandTotal = pipeline.reduce((sum, p) => sum + Number(p.total_value || 0), 0);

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
    <div className={cn('max-w-7xl mx-auto pb-10', className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-muted">Drag deals across stages. Order and stage are persisted to the database.</p>
        </div>
        <button
          type="button"
          onClick={() => window.alert('Add deal form coming soon.')}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition"
        >
          Add Deal
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {PIPELINE_STAGES.map((stage) => {
          const t = stageTotals[stage.id] || { count: 0, total: 0 };
          return (
            <div key={stage.id} className="rounded-xl border border-border bg-background p-4">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-foreground">{stage.label}</span>
              </div>
              <div className="text-2xl font-bold text-foreground">${t.total.toLocaleString()}</div>
              <p className="text-sm text-muted">{t.count} deal{t.count !== 1 ? 's' : ''}</p>
            </div>
          );
        })}
        <div className="rounded-xl border border-border bg-primary-50 p-4">
          <span className="text-sm font-semibold text-primary-900">Total Pipeline Value</span>
          <div className="text-2xl font-bold text-primary-600">${grandTotal.toLocaleString()}</div>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            deals={dealsByStage[stage.id] || []}
          />
        ))}
      </div>
    </div>
  );
}
