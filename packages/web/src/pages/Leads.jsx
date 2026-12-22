import { useState, useCallback, useEffect } from 'react';
import { leadsApi } from '../api/leads';
import LeadFilters from '../components/leads/LeadFilters';
import LeadsTable from '../components/leads/LeadsTable';
import LeadsCardView from '../components/leads/LeadsCardView';
import LeadCsvExport from '../components/leads/LeadCsvExport';
import LeadForm from '../components/leads/LeadForm';
import LeadDetailDrawer from '../components/leads/LeadDetailDrawer';
import { formatCurrency } from '../lib/utils';
import { LeadsSkeleton, useDelayedLoading } from '../components/ui/Skeleton';
import { useUndoToast } from '../hooks/useUndoToast';

const DEFAULT_FILTERS = { stage: '', priority: '', source: '', search: '', page: 1 };
const DEFAULT_SORT = { column: 'createdAt', direction: 'desc' };
const LIMIT = 20;

const normalizeLead = (lead) => ({
  id: lead.id,
  name: lead.name,
  email: lead.email,
  phone: lead.phone || '',
  company:
    lead.company ||
    (typeof lead.name === 'string' && lead.name.includes(' · ')
      ? lead.name.split(' · ').slice(1).join(' · ')
      : ''),
  stage: lead.stage || 'new',
  priority: lead.priority || 'medium',
  source: lead.source || 'website',
  value: lead.value,
  expectedCloseDate: lead.expectedCloseDate || lead.expected_close_date || '',
  notes: lead.notes || '',
  createdAt: lead.createdAt || lead.created_at || new Date().toISOString(),
});

const normalizeResponse = (data) => {
  if (Array.isArray(data)) return { leads: data.map(normalizeLead), total: data.length };
  const leads = (data.leads || data.data || []).map(normalizeLead);
  const total = data.meta?.total ?? data.total ?? leads.length;
  return { leads, total };
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [sort, setSort] = useState({ ...DEFAULT_SORT });
  const [view, setView] = useState('table');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLead, setDrawerLead] = useState(null);
  const { scheduleUndo } = useUndoToast();

  const buildParams = useCallback(() => ({
    stage: filters.stage,
    priority: filters.priority,
    source: filters.source,
    search: filters.search,
    sort: sort.column,
    order: sort.direction,
    page: filters.page,
    limit: LIMIT,
  }), [filters, sort]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await leadsApi.list(buildParams());
      const { leads: items, total: count } = normalizeResponse(res.data);
      setLeads(items);
      setTotal(count);
    } catch (err) {
      setError(err.message || 'Failed to load leads.');
      setLeads([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleFiltersChange = (next) => {
    setFilters({ ...next });
  };

  const handleSortChange = (column) => {
    if (sort.column === column) {
      setSort({ column, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      setSort({ column, direction: 'asc' });
    }
  };

  const toggleSelection = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? new Set(leads.map((l) => l.id)) : new Set());
  };

  const openDrawer = (lead) => {
    setDrawerLead(lead);
    setDrawerOpen(true);
  };

  const handleDelete = (id) => {
    const previousLeads = leads;
    const previousTotal = total;
    const target = leads.find((l) => l.id === id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setTotal((prev) => Math.max(0, prev - 1));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    scheduleUndo({
      message: `Deleted ${target?.name || 'lead'}`,
      onUndo: () => {
        setLeads(previousLeads);
        setTotal(previousTotal);
      },
      onCommit: async () => {
        await leadsApi.remove(id);
        await fetchLeads();
      },
    });
  };

  const handleBulkDelete = async () => {
    const ids = [...selectedIds];
    if (!ids.length || !window.confirm(`Delete ${ids.length} selected leads?`)) return;
    try {
      await leadsApi.bulkDelete(ids);
      await fetchLeads();
      setSelectedIds(new Set());
    } catch (err) {
      window.alert(err.message || 'Bulk delete failed.');
    }
  };

  const handleSave = async (data) => {
    if (editing) {
      await leadsApi.update(editing.id, data);
    } else {
      await leadsApi.create(data);
    }
    setEditing(null);
    await fetchLeads();
  };

  const showSkeleton = useDelayedLoading(loading, 300);

  const canDelete = selectedIds.size > 0;

  const exportParams = {
    stage: filters.stage,
    priority: filters.priority,
    source: filters.source,
    search: filters.search,
    sort: sort.column,
    order: sort.direction,
  };

  const openPipelineValue = leads
    .filter((l) => !['won', 'lost'].includes(String(l.stage).toLowerCase()))
    .reduce((sum, l) => sum + Number(l.value || 0), 0);
  const wonValue = leads
    .filter((l) => String(l.stage).toLowerCase() === 'won')
    .reduce((sum, l) => sum + Number(l.value || 0), 0);
  const avgDealSize = leads.length
    ? leads.reduce((sum, l) => sum + Number(l.value || 0), 0) / leads.length
    : 0;

  return (
    <div className="w-full pb-20">
      {/* Header + actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
          <p className="text-muted">
            {total} lead{total !== 1 ? 's' : ''} across all stages
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition"
          >
            Add lead
          </button>
          <LeadCsvExport params={exportParams} />
        </div>
      </div>

      {/* 4 Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Total Leads</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{total}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Open Pipeline</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {formatCurrency(openPipelineValue)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Won Value</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatCurrency(wonValue)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Average Deal Size</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {formatCurrency(avgDealSize)}
          </p>
        </div>
      </div>

      {/* Filters + search */}
      <LeadFilters filters={filters} onChange={handleFiltersChange} />

      {/* Toolbar: view toggle + selection summary */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-1">
          {['table', 'card'].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-sm rounded-md transition ${
                view === v
                  ? 'bg-primary-100 text-primary-900 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              aria-pressed={view === v}
            >
              {v === 'table' ? 'Table' : 'Cards'}
            </button>
          ))}
        </div>
        {selectedIds.size > 0 && (
          <span className="text-sm text-muted">
            {selectedIds.size} lead{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
        )}
      </div>

      {/* Views */}
      {loading ? (
        showSkeleton ? <LeadsSkeleton /> : null
      ) : error ? null : (
        <div className="mt-4">
          {view === 'table' ? (
            <LeadsTable
              leads={leads}
              sort={sort}
              onSortChange={handleSortChange}
              selectedIds={selectedIds}
              onSelectToggle={toggleSelection}
              onSelectAll={toggleSelectAll}
              onEdit={(lead) => {
                setEditing(lead);
                setFormOpen(true);
              }}
              onDelete={handleDelete}
              onOpenDrawer={openDrawer}
            />
          ) : (
            <LeadsCardView
              leads={leads}
              selectedIds={selectedIds}
              onSelectToggle={toggleSelection}
              onEdit={(lead) => {
                setEditing(lead);
                setFormOpen(true);
              }}
              onDelete={handleDelete}
              onOpenDrawer={openDrawer}
            />
          )}
        </div>
      )}

      {/* Empty state */}
      {leads.length === 0 && !error && !loading && (
        <div className="mt-8 flex flex-col items-center justify-center py-12 text-center text-muted">
          <p>No leads found.</p>{' '}
          {(
            filters.stage || filters.priority || filters.source || filters.search
          ) && (
            <button
              type="button"
              onClick={() =>
                setFilters({ stage: '', priority: '', source: '', search: '', page: 1 })
              }
              className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div role="alert" className="mt-6 max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
          <p className="text-rose-800">{error}</p>
          <button
            type="button"
            onClick={fetchLeads}
            className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Add/Edit form modal */}
      <LeadForm
        open={formOpen}
        lead={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSave={handleSave}
      />

      {/* Floating Bulk Action Bar */}
      {canDelete && (
        <div
          role="region"
          aria-label="Bulk actions"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 rounded-full border border-border bg-surface px-5 py-2.5 shadow-xl"
        >
          <span className="text-sm font-medium text-foreground tabular-nums">
            {selectedIds.size} selected
          </span>
          <button
            type="button"
            onClick={handleBulkDelete}
            className="min-h-[36px] px-4 rounded-full bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition"
          >
            Delete selected ({selectedIds.size})
          </button>
        </div>
      )}

      {/* Lead detail drawer */}
      <LeadDetailDrawer
        open={drawerOpen}
        lead={drawerLead}
        onClose={() => { setDrawerOpen(false); setDrawerLead(null); }}
      />
    </div>
  );
}
