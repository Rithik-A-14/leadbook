import { useState, useEffect } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { dealsApi } from '../api/deals';

const STAGES = [
  { id: 'new', label: 'New', color: 'bg-gray-100 text-gray-700' },
  { id: 'qualified', label: 'Qualified', color: 'bg-blue-100 text-blue-700' },
  { id: 'proposal', label: 'Proposal', color: 'bg-amber-100 text-amber-700' },
  { id: 'won', label: 'Won', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'lost', label: 'Lost', color: 'bg-rose-100 text-rose-700' },
];

export default function Pipeline() {
  const [deals, setDeals] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [draggingId, setDraggingId] = useState(null);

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
  STAGES.forEach((s) => { dealsByStage[s.id] = []; });
  deals.forEach((d) => {
    if (!dealsByStage[d.stage]) dealsByStage[d.stage] = [];
    dealsByStage[d.stage].push(d);
  });

  const stageTotals = {};
  pipeline.forEach((p) => {
    stageTotals[p.stage] = { count: Number(p.deal_count), total: Number(p.total_value || 0) };
  });

  const handleDragStart = (id) => setDraggingId(id);
  const handleDragEnd = () => setDraggingId(null);

  const handleDrop = async (targetStageId) => {
    if (!draggingId) return;
    const deal = deals.find((d) => d.id === draggingId);
    if (!deal || deal.stage === targetStageId) return;
    try {
      await dealsApi.update(draggingId, { stage: targetStageId });
      await load();
    } catch (err) {
      setError(err.message || 'Failed to move deal.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span>Loading pipeline…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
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

  const grandTotal = pipeline.reduce((sum, p) => sum + Number(p.total_value || 0), 0);

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-muted">Drag deals across stages. Order and stage are persisted to the database.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.alert('Add deal form would open here (F7 UI stub).');
          }}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition"
        >
          <Plus size={18} className="mr-2" /> Add Deal
        </button>
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {STAGES.map((stage) => {
          const t = stageTotals[stage.id] || { count: 0, total: 0 };
          return (
            <div key={stage.id} className={`rounded-xl border border-border bg-background p-4 ${stage.color.split(' ')[0]}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-foreground">{stage.label}</span>
                <span className="text-xs font-medium">{stage.color.split(' ')[1]}</span>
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

      {/* Kanban board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            deals={dealsByStage[stage.id] || []}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={handleDrop}
          />
        ))}
      </div>

      {draggingId && (
        <div className="fixed bottom-4 right-4 bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          Moving deal {draggingId}…
        </div>
      )}
    </div>
  );
}

function KanbanColumn({ stage, deals: columnDeals, onDragStart, onDragEnd, onDrop }) {
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id) {
      onDrop(stage.id);
    }
  };

  return (
    <div
      className="w-72 flex-shrink-0 rounded-xl border border-border bg-gray-50 flex flex-col"
      style={{ minHeight: '600px' }}
    >
      <div className="border-b border-border px-3 py-2 flex items-center justify-between">
        <span className={`font-semibold text-sm ${stage.color.split(' ')[1]}`}>{stage.label}</span>
        <span className="text-xs text-muted">{columnDeals.length}</span>
      </div>
      <div
        className="flex-1 overflow-y-auto p-2 space-y-2"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {columnDeals.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            stageId={stage.id}
          />
        ))}
      </div>
    </div>
  );
}

function DealCard({ deal, onDragStart, onDragEnd, stageId }) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        onDragStart(deal.id);
        e.dataTransfer.setData('text/plain', deal.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={onDragEnd}
      className="rounded-lg border border-border bg-background p-3 shadow-sm cursor-grab active:cursor-grabbing transition"
    >
      <div className="flex justify-between items-start mb-1">
        <span className="text-xs font-semibold">{stageId}</span>
        <span className="text-xs text-muted">${Number(deal.value || 0).toLocaleString()}</span>
      </div>
      <div className="text-sm font-medium text-foreground truncate">{deal.lead_id}</div>
      <div className="text-xs text-muted mt-1">ID: {deal.id.slice(0, 8)}…</div>
    </div>
  );
}
