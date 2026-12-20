export default function KPICard({ title, value, subtitle, trend, trendLabel }) {
  const isPositive = trend != null && trend >= 0;
  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <div className="flex items-between justify-between mb-2">
        <div>
          <p className="text-xs font-semibold text-muted uppercase tracking-wider">
            {title}
          </p>
          <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted">{subtitle}</p>
          )}
        </div>
        {trend != null && (
          <span
            className={`text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-rose-600'} flex items-center gap-1`}
          >
            {isPositive ? '▲' : '▼'} {Math.abs(trend)}% {trendLabel}
          </span>
        )}
      </div>
    </div>
  );
}
