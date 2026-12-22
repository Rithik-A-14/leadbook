import { formatCurrency } from '../../lib/utils';

const stageColors = {
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
  qualified: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  proposal: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300',
  won: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  lost: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
};

const priorityColors = {
  low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  high: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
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
          className="relative flex flex-col rounded-xl border border-border bg-surface shadow-sm hover:border-[var(--accent)]/40 overflow-hidden cursor-pointer group transition-colors motion-reduce:transition-none"
          onClick={() => onOpenDrawer(lead)}
        >
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-[var(--accent)]"
                  checked={isSelected(lead.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    onSelectToggle(lead.id);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Select ${lead.name}`}
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-foreground truncate">{lead.name}</h3>
                  <p className="text-xs text-muted truncate mt-0.5">{lead.email}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize shrink-0 ${
                  priorityColors[lead.priority] ?? 'bg-surface-subtle text-muted'
                }`}
              >
                {lead.priority}
              </span>
            </div>

            {lead.company && (
              <p className="text-xs text-muted truncate mb-2">{lead.company}</p>
            )}

            <div className="flex items-center gap-2 mb-3">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                  stageColors[String(lead.stage || '').toLowerCase()] ?? 'bg-surface-subtle text-foreground'
                }`}
              >
                {lead.stage}
              </span>
            </div>

            <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground tabular-nums">
                {lead.value != null ? formatCurrency(lead.value) : '—'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(lead);
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-foreground hover:bg-surface-subtle rounded-md transition-colors"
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
                  className="px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-colors"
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
