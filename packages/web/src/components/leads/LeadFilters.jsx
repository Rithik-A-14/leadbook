import { Search } from 'lucide-react';

const STAGES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed-won', label: 'Closed Won' },
  { value: 'closed-lost', label: 'Closed Lost' },
];

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const SOURCES = [
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'cold-call', label: 'Cold Call' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'email', label: 'Email' },
  { value: 'other', label: 'Other' },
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

export default function LeadFilters({ filters, onChange }) {
  const setFilter = (key, value) =>
    onChange({ ...filters, [key]: value, page: 1 });

  const clearFilter = (key) =>
    onChange({ ...filters, [key]: '', page: 1 });

  const chipGroup = ({ title, key, items, colorFor }) => (
    <section className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-muted uppercase tracking-wider shrink-0">
        {title}
      </span>
      <div className="flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => clearFilter(key)}
          className={`px-2 py-1 text-xs rounded border border-transparent ${!filters[key] ? 'bg-primary-100 text-primary-900' : 'text-gray-500 hover:bg-gray-100'}`}
          aria-pressed={!filters[key]}
        >
          All
        </button>
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(key, item.value)}
            className={`px-2.5 py-1 text-xs rounded border border-transparent ${
              filters[key] === item.value
                ? colorFor(item.value)
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            aria-pressed={filters[key] === item.value}
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted pointer-events-none" />
          <input
            type="search"
            name="search"
            value={filters.search ?? ''}
            onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
            placeholder="Search name, email, company…"
            className="block w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-background focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            aria-label="Search leads"
          />
        </div>

        {(
          filters.stage || filters.priority || filters.source || filters.search
        ) && (
          <button
            type="button"
            onClick={() =>
              onChange({ stage: '', priority: '', source: '', search: '', page: 1 })
            }
            className="self-start sm:self-auto flex items-center gap-1 px-2.5 py-1.5 text-xs rounded border border-border bg-gray-50 text-gray-600 hover:bg-gray-100"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {chipGroup({ title: 'Stage', key: 'stage', items: STAGES, colorFor: (v) => stageColors[v] ?? 'bg-gray-100 text-gray-800' })}
        {chipGroup({ title: 'Priority', key: 'priority', items: PRIORITIES, colorFor: (v) => priorityColors[v] ?? 'bg-gray-100 text-gray-800' })}
        {chipGroup({ title: 'Source', key: 'source', items: SOURCES, colorFor: () => 'bg-gray-100 text-gray-800' })}
      </div>
    </div>
  );
}
