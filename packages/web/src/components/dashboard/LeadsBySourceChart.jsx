export default function LeadsBySourceChart({ data }) {
  const total = data.reduce((sum, d) => sum + Number(d.count), 0) || 1;

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Leads by Source</h3>
      <div className="space-y-3">
        {data.map((source) => {
          const pct = total > 0 ? (Number(source.count) / total) * 100 : 0;
          return (
            <div key={source.source} className="flex items-center gap-3">
              <span className="w-20 text-xs font-medium text-muted">
                {source.source.charAt(0).toUpperCase() + source.source.slice(1)}
              </span>
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-600 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-8 text-xs text-muted text-right">
                {source.count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
