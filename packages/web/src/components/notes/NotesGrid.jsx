import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { leadsApi } from '../../api/leads';
import { notesApi } from '../../api/notes';
import NoteCard from './NoteCard.jsx';
import NoteForm from './NoteForm.jsx';
import { useUndoToast } from '../../hooks/useUndoToast';

export default function NotesGrid() {
  const [notes, setNotes] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterLeadId, setFilterLeadId] = useState('');
  const [search, setSearch] = useState('');
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [chipFilter, setChipFilter] = useState('all'); // 'all' | 'pinned' | 'linked' | 'unlinked'
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { scheduleUndo } = useUndoToast();

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filterLeadId) params.leadId = filterLeadId;
      if (search) params.search = search;
      if (showPinnedOnly) params.pinned = 'true';
      const res = await notesApi.list(params);
      setNotes(res.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load notes.');
    } finally {
      setLoading(false);
    }
  }, [filterLeadId, search, showPinnedOnly]);

  useEffect(() => {
    fetchNotes();
    loadLeads();
  }, [fetchNotes]);

  async function loadLeads() {
    try {
      const res = await leadsApi.list({ limit: 100 });
      const data = res.data;
      setLeads(Array.isArray(data) ? data : data.leads || []);
    } catch {
      // Leads dropdown is optional
    }
  }

  const handleSave = async (values) => {
    try {
      if (editing) {
        await notesApi.update(editing.id, values);
      } else {
        await notesApi.create(values);
      }
      setFormOpen(false);
      setEditing(null);
      await fetchNotes();
    } catch (err) {
      setError(err.message || 'Failed to save note.');
    }
  };

  const handleDelete = (id) => {
    const previous = notes;
    setNotes((prev) => prev.filter((n) => n.id !== id));
    scheduleUndo({
      message: 'Deleted note',
      onUndo: () => setNotes(previous),
      onCommit: async () => {
        await notesApi.remove(id);
      },
    });
  };

  const visibleNotes = notes.filter((n) => {
    if (chipFilter === 'pinned' && !n.pinned) return false;
    if (chipFilter === 'linked' && !n.lead_id) return false;
    if (chipFilter === 'unlinked' && n.lead_id) return false;
    if (showPinnedOnly && !n.pinned) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!String(n.content || '').toLowerCase().includes(q)) return false;
    }
    return true;
  });
  const pinnedNotes = visibleNotes.filter((n) => n.pinned);
  const unpinnedNotes = visibleNotes.filter((n) => !n.pinned);
  const totalPinned = notes.filter((n) => n.pinned).length;
  const totalLinked = notes.filter((n) => Boolean(n.lead_id)).length;
  const totalUnlinked = notes.length - totalLinked;

  if (loading) {
    return (
      <div role="status" className="max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-3 text-muted">
        <div className="w-6 h-6 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        <span>Loading notes…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="w-full p-6 rounded-xl border border-rose-200 bg-rose-50">
        <h1 className="text-xl font-semibold text-rose-900 mb-2">Notes</h1>
        <p className="text-rose-800">{error}</p>
        <button
          type="button"
          onClick={fetchNotes}
          className="mt-3 min-h-[44px] px-3 text-sm text-[var(--accent)] hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted">
            {notes.length} note{notes.length !== 1 ? 's' : ''} across your leads
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setEditing(null); setFormOpen(true); }}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition"
        >
          Add Note
        </button>
      </div>

      {/* 4 Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Total Notes</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{notes.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Pinned</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--accent)] tabular-nums">{totalPinned}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Linked</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{totalLinked}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Unlinked</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{totalUnlinked}</p>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4" role="tablist" aria-label="Filter notes">
        {[
          { id: 'all', label: 'All' },
          { id: 'pinned', label: 'Pinned' },
          { id: 'linked', label: 'Linked' },
          { id: 'unlinked', label: 'Unlinked' },
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            role="tab"
            aria-selected={chipFilter === chip.id}
            onClick={() => setChipFilter(chip.id)}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-medium transition ${
              chipFilter === chip.id
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-border bg-surface text-muted hover:text-foreground'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted pointer-events-none" />
          <input
            type="search"
            placeholder="Search note content…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Search notes"
          />
        </div>
        <select
          value={filterLeadId}
          onChange={(e) => setFilterLeadId(e.target.value)}
          aria-label="Filter notes by lead"
          className="px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All leads</option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>
              {lead.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showPinnedOnly}
            onChange={(e) => setShowPinnedOnly(e.target.checked)}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-muted">Pinned only</span>
        </label>
      </div>

      {/* Aligned responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {[...pinnedNotes, ...unpinnedNotes].map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onUpdate={(updated) => {
              setNotes((prev) =>
                prev.map((n) => (n.id === updated.id ? updated : n))
              );
            }}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {notes.length === 0 && (
        <div className="mt-12 flex flex-col items-center justify-center py-16 text-center text-muted">
          <p>No notes found.</p>
          {(
            filterLeadId || search || showPinnedOnly
          ) && (
            <button
              type="button"
              onClick={() => {
                setFilterLeadId('');
                setSearch('');
                setShowPinnedOnly(false);
              }}
              className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      <NoteForm
        open={formOpen}
        leads={leads}
        note={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSave={handleSave}
      />
    </div>
  );
}
