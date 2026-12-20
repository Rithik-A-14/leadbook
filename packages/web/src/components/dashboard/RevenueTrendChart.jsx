import { formatCurrency } from '../../lib/utils';

export default function RevenueTrendChart({ data }) {
  const maxValue = Math.max(0, ...data.map((d) => Number(d.value)), 1);

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Revenue Won Trend</h3>
      <div className="h-48 flex items-end gap-1 w-full">
        {data.map((point) => {
          const pct = maxValue > 0 ? (Number(point.value) / maxValue) * 100 : 0;
          return (
            <div key={point.month} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-emerald-100 rounded-full overflow-hidden"
                style={{ height: `${pct}%` }}
              >
                <div
                  className="h-full bg-emerald-600"
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-[10px] text-muted">{point.month.slice(5)}</span>
              <span className="text-[10px] font-semibold text-emerald-600">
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
