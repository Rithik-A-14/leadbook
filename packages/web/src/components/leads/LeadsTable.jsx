import { formatCurrency } from '../../lib/utils';

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'company', label: 'Company', sortable: true },
  { key: 'stage', label: 'Stage', sortable: true },
  { key: 'priority', label: 'Priority', sortable: true },
  { key: 'source', label: 'Source', sortable: true },
  { key: 'value', label: 'Value', sortable: true },
  { key: 'createdAt', label: 'Created', sortable: true },
];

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

export default function LeadsTable({
  leads,
  sort,
  onSortChange,
  selectedIds,
  onSelectToggle,
  onSelectAll,
  onEdit,
  onDelete,
  onOpenDrawer,
}) {
  const isSelected = (id) => selectedIds.has(id);

  const sortIcon = (column) => {
    if (sort.column !== column) return '';
    return sort.direction === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <div className="rounded-xl border border-border bg-background shadow-sm overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <thead className="bg-gray-50 border-b border-border">
          <tr>
            <th className="w-8 px-4 py-3">
              <input
                type="checkbox"
                checked={selectedIds.size > 0 && selectedIds.size === leads.length}
                onChange={(e) => onSelectAll(e.target.checked)}
                aria-label="Select all"
              />
            </th>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider cursor-pointer select-none hover:bg-gray-100 whitespace-nowrap"
                onClick={() => col.sortable && onSortChange(col.key)}
                scope="col"
                aria-sort={
                  sort.column === col.key
                    ? sort.direction === 'asc' ? 'ascending' : 'descending'
                    : 'none'
                }
              >
                {col.label}{sortIcon(col.key)}
              </th>
            ))}
            <th className="px-4 py-3 text-right"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {leads.map((lead) => (
            <tr
              key={lead.id}
              className="hover:bg-gray-50 cursor-pointer group"
              onClick={() => onOpenDrawer(lead)}
            >
              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={isSelected(lead.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    onSelectToggle(lead.id);
                  }}
                  aria-label={`Select ${lead.name}`}
                />
              </td>
              <td className="px-4 py-3 font-medium text-foreground">
                {lead.name}
              </td>
              <td className="px-4 py-3 text-muted">
                {lead.email}
              </td>
              <td className="px-4 py-3 text-muted">
                {lead.company}
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${stageColors[lead.stage] ?? 'bg-gray-100 text-gray-800'}`}>
                  {lead.stage}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${priorityColors[lead.priority] ?? 'bg-gray-100 text-gray-800'}`}>
                  {lead.priority}
                </span>
              </td>
              <td className="px-4 py-3 text-muted">{lead.source}</td>
              <td className="px-4 py-3 text-muted tabular-nums">
                {lead.value != null ? formatCurrency(lead.value) : '—'}
              </td>
              <td className="px-4 py-3 text-muted text-xs">
                {new Date(lead.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(lead);
                  }}
                  className="text-primary-600 hover:text-primary-800 text-sm"
                  aria-label={`Edit ${lead.name}`}
                >
                  Edit
                </button>
                {' | '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(lead.id);
                  }}
                  className="text-red-600 hover:text-red-800 text-sm"
                  aria-label={`Delete ${lead.name}`}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
