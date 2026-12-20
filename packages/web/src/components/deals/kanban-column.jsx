import DealCard from './deal-card.jsx';

export default function KanbanColumn({ stage, deals: columnDeals }) {
  return (
    <div className="w-72 flex-shrink-0 rounded-xl border border-border bg-gray-50 flex flex-col min-h-[320px] sm:min-h-[480px]">
      <div className="border-b border-border px-3 py-2 flex items-center justify-between">
        <span className="font-semibold text-sm">{stage.label}</span>
        <span className="text-xs text-muted">{columnDeals.length}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {columnDeals.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted">No deals</p>
        ) : (
          columnDeals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))
        )}
      </div>
    </div>
  );
}
