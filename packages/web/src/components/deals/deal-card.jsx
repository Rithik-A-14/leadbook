export default function DealCard({ deal }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-sm cursor-default transition">
      <div className="flex justify-between items-start mb-1">
        <span className="text-xs font-semibold">{deal.stage}</span>
        <span className="text-xs text-muted">${Number(deal.value || 0).toLocaleString()}</span>
      </div>
      <div className="text-sm font-medium text-foreground truncate">{deal.lead_id}</div>
      <div className="text-xs text-muted mt-1">ID: {String(deal.id ?? '').slice(0, 8)}…</div>
    </div>
  );
}
