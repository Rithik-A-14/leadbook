import DealCard from './deal-card.jsx';
import { formatCurrency } from '../../lib/utils';

export default function KanbanColumn({
  stage,
  deals: columnDeals,
  canMovePrev = false,
  canMoveNext = false,
  prevStageLabel = '',
  nextStageLabel = '',
  onMoveStage,
}) {
  const columnTotal = columnDeals.reduce((sum, d) => sum + Number(d.value || 0), 0);

  return (
    <div className="w-full min-w-0 rounded-xl border border-border bg-surface-subtle flex flex-col min-h-[220px] xl:min-h-[480px]">
      <div className="border-b border-border px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-sm text-foreground truncate">{stage.label}</span>
          <span className="inline-flex items-center justify-center rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted border border-border tabular-nums">
            {columnDeals.length}
          </span>
        </div>
        <span className="text-xs font-medium text-muted tabular-nums shrink-0">
          {formatCurrency(columnTotal)}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {columnDeals.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted">No deals</p>
        ) : (
          columnDeals.map((deal) => (
            <DealCard
              key={deal.id}
              deal={deal}
              canMovePrev={canMovePrev}
              canMoveNext={canMoveNext}
              prevStageLabel={prevStageLabel}
              nextStageLabel={nextStageLabel}
              onMoveStage={onMoveStage}
            />
          ))
        )}
      </div>
    </div>
  );
}
