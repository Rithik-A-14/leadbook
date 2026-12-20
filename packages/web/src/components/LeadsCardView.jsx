const stageColors = {
  'new': 'bg-blue-100 text-blue-800',
  contacted: 'bg-purple-100 text-purple-800',
  qualified: 'bg-amber-100 text-amber-800',
  proposal: 'bg-indigo-100 text-indigo-800',
  negotiation: 'bg-orange-100 text-orange-800',
  'closed-won': 'bg-emerald-100 text-emerald-800',
  'closed-lost': 'bg-rose-100 text-rose-800',
};

const priorityColors = {
  low: 'bg-emerald-100 text-emerald-800',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800',
};

export default function LeadsCardView({
  leads,
  selectedIds,
  onSelectToggle,
  onEdit,
  onDelete,
  onOpenDrawer,
}) {
  const isSelected = (id) => selectedIds.has(id);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {leads.map((lead) => (
        <div
          key={lead.id}
          className="relative flex flex-col rounded-xl border border-border bg-background shadow-sm overflow-hidden cursor-pointer group"
          onClick={() => onOpenDrawer(lead)}
        >
          <input
            type="checkbox"
            className="absolute top-3 left-3 z-10"
            checked={isSelected(lead.id)}
            onChange={(e) => {
              e.stopPropagation();
              onSelectToggle(lead.id);
            }}
            aria-label={`Select ${lead.name}`}
          />
          <div className="p-4 flex-1">
            <div className="flex justify-between items-start gap-2 mb-1">
              <h3 className="font-semibold text-foreground">{lead.name}</h3>
              <span className={`text-xs font-semibold ${priorityColors[lead.priority] ?? 'text-gray-600'}`}>
                {lead.priority}
              </span>
            </div>
            <p className="text-sm text-muted mb-3">{lead.email}</p>
            <p className="text-xs text-muted mb-3">{lead.company}</p>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold mb-3 ${stageColors[lead.stage] ?? 'bg-gray-100 text-gray-800'}`}>
              {lead.stage}
            </span>
            <div className="mt-auto flex items-end justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">
                {lead.value != null ? `$${Number(lead.value).toLocaleString()}` : '—'}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(lead);
                  }}
                  className="p-1.5 text-primary-600 hover:bg-primary-50 rounded"
                  aria-label={`Edit ${lead.name}`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(lead.id);
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  aria-label={`Delete ${lead.name}`}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
