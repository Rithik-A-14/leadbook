import { formatCurrency } from '../../lib/utils';

export default function RevenueTrendChart({ data }) {
  const maxValue = Math.max(0, ...data.map((d) => Number(d.value)), 1);

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Revenue Won Trend</h3>
      <div className="h-48 flex items-end gap-3 w-full pt-2">
        {data.map((point) => {
          const pct = maxValue > 0 ? Math.round((Number(point.value) / maxValue) * 100) : 0;
          return (
            <div key={point.month} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className="w-full max-w-[44px] bg-emerald-600 dark:bg-emerald-500 rounded-t-md transition-all duration-300 motion-reduce:transition-none"
                  style={{ height: `${Math.max(pct, 8)}%` }}
                  title={`${point.month}: $${Number(point.value).toLocaleString()}`}
                />
              </div>
              <span className="text-[11px] text-muted tabular-nums">{point.month.slice(5)}</span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                ${Number(point.value).toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-4 border-t border-border flex justify-between">
        <span className="text-xs text-muted">Total won (6 mo)</span>
        <span className="text-lg font-bold text-foreground">
          {formatCurrency(
            data.reduce((sum, d) => sum + Number(d.value || 0), 0)
          )}
        </span>
      </div>
    </div>
  );
}
