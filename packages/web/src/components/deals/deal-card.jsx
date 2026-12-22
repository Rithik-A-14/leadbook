import { ArrowLeft, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

export default function DealCard({
  deal,
  canMovePrev = false,
  canMoveNext = false,
  prevStageLabel = '',
  nextStageLabel = '',
  onMoveStage,
}) {
  const displayName = deal.leadName || deal.lead_name || deal.lead_id;

  return (
    <div className="group rounded-lg border border-border bg-surface p-3 shadow-sm hover:border-[var(--accent)]/40 transition-colors motion-reduce:transition-none">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <span className="text-xs font-medium text-muted">{deal.stage}</span>
        <span className="text-xs font-semibold text-foreground tabular-nums">
          {formatCurrency(deal.value || 0)}
        </span>
      </div>

      <div className="text-sm font-medium text-foreground truncate" title={displayName}>
        {displayName}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted tabular-nums">
          #{String(deal.id ?? '').slice(0, 6)}
        </span>

        {onMoveStage && (
          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity motion-reduce:transition-none">
            <button
              type="button"
              disabled={!canMovePrev}
              onClick={() => onMoveStage(deal, -1)}
              aria-label={canMovePrev ? `Move ${displayName} back to ${prevStageLabel}` : 'Already in first stage'}
              title={canMovePrev ? `Move to ${prevStageLabel}` : undefined}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted hover:text-foreground hover:bg-surface-subtle disabled:opacity-30 disabled:pointer-events-none transition-colors motion-reduce:transition-none"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canMoveNext}
              onClick={() => onMoveStage(deal, 1)}
              aria-label={canMoveNext ? `Move ${displayName} forward to ${nextStageLabel}` : 'Already in final stage'}
              title={canMoveNext ? `Move to ${nextStageLabel}` : undefined}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted hover:text-foreground hover:bg-surface-subtle disabled:opacity-30 disabled:pointer-events-none transition-colors motion-reduce:transition-none"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
