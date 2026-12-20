import { formatCurrency } from '../../lib/utils';

export default function PipelineChart({ data }) {
  const maxCount = Math.max(0, ...data.map((d) => Number(d.count)), 1);
  const totalValue = data.reduce((sum, d) => sum + Number(d.value || 0), 0);

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Pipeline by Stage</h3>
      <div className="space-y-3">
        {data.map((stage) => {
          const pct = maxCount > 0 ? (Number(stage.count) / maxCount) * 100 : 0;
          return (
            <div key={stage.stage} className="flex items-center gap-3">
              <span
                className={`w-16 text-xs font-medium ${getStageColor(stage.stage)}`}
              >
                {stage.stage.charAt(0).toUpperCase() + stage.stage.slice(1)}
              </span>
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getStageColor(stage.stage)} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-10 text-xs text-muted text-right">
                {stage.count} deals
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted">Total pipeline value</p>
        <p className="text-lg font-bold text-foreground">
          {formatCurrency(totalValue)}
        </p>
      </div>
    </div>
  );
}

function getStageColor(stage) {
  switch (stage) {
    case 'new': return 'text-blue-600';
    case 'qualified': return 'text-purple-600';
    case 'proposal': return 'text-amber-600';
    case 'won': return 'text-emerald-600';
    case 'lost': return 'text-rose-600';
    default: return 'text-gray-600';
  }
}
