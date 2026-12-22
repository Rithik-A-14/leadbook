import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Search, LayoutGrid, AlertCircle } from 'lucide-react';
import { contactsApi } from '../api/contacts';
import ContactsGrid from '../components/contacts/ContactsGrid';
import ContactTags from '../components/contacts/ContactTags';
import ContactDetailDrawer from '../components/contacts/ContactDetailDrawer';
import ContactForm from '../components/contacts/ContactForm';
import { useUndoToast } from '../hooks/useUndoToast';

/**
 * Contacts page — searchable, taggable contact grid with favorites, a detail
 * drawer, and full CRUD.
 */
export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [activeTags, setActiveTags] = useState([]);

  const [drawerContact, setDrawerContact] = useState(null);
  const [formContact, setFormContact] = useState(null); // null => add
  const [openForm, setOpenForm] = useState(false);
  const { scheduleUndo } = useUndoToast();

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await contactsApi.list();
      const raw = Array.isArray(data) ? data : data.contacts ?? [];
      setContacts(
        raw.map((c) => ({
          ...c,
          company:
            c.company ||
            (typeof c.name === 'string' && c.name.includes(' · ')
              ? c.name.split(' · ').slice(1).join(' · ')
              : ''),
        }))
      );
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const allTags = useMemo(() => {
    const set = new Set();
    contacts.forEach((c) => (c.tags ?? []).forEach((t) => set.add(t)));
    return [...set].sort();
  }, [contacts]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return contacts.filter((c) => {
      const matchSearch =
        !q ||
        String(c.name ?? '').toLowerCase().includes(q) ||
        String(c.email ?? '').toLowerCase().includes(q) ||
        String(c.phone ?? '').toLowerCase().includes(q) ||
        String(c.company ?? '').toLowerCase().includes(q);
      const matchTags =
        activeTags.length === 0 ||
        activeTags.some((t) => (c.tags ?? []).includes(t));
      return matchSearch && matchTags;
    });
  }, [contacts, search, activeTags]);

  const toggleTag = (tag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleFavoriteToggle = async (id, current) => {
    const next = !current;
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, favorite: next } : c))
    );
    try {
      await contactsApi.update(id, { favorite: next });
    } catch (err) {
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, favorite: current } : c))
      );
      setError(err.message || 'Failed to update favorite');
    }
  };

  const handleSave = async (values) => {
    try {
      if (formContact) {
        await contactsApi.update(formContact.id, values);
      } else {
        await contactsApi.create(values);
      }
      setOpenForm(false);
      setFormContact(null);
      await fetchContacts();
    } catch (err) {
      setError(err.message || 'Failed to save contact');
    }
  };

  const handleDelete = (id) => {
    const previous = contacts;
    const target = contacts.find((c) => c.id === id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
    setDrawerContact(null);
    scheduleUndo({
      message: `Deleted ${target?.name || 'contact'}`,
      onUndo: () => setContacts(previous),
      onCommit: async () => {
        await contactsApi.remove(id);
      },
    });
  };

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-center gap-3">
          <AlertCircle size={18} className="text-red-600" />
          <div>
            <p className="text-sm text-red-800">{error}</p>
            <button
              type="button"
              onClick={fetchContacts}
              className="text-xs text-red-600 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
          <p className="text-muted">
            Manage your contacts. Star favorites to pin them to the top.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFormContact(null);
              setOpenForm(true);
            }}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition"
          >
            <Plus size={18} /> Add contact
          </button>
        </div>
      </div>

      {/* 4 Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Total Contacts</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{contacts.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Favorites</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--accent)] tabular-nums">
            {contacts.filter((c) => c.favorite).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Companies</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {new Set(contacts.map((c) => c.company).filter(Boolean)).size}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Tagged</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {contacts.filter((c) => (c.tags ?? []).length > 0).length}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="relative w-full lg:w-96">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted"
          />
          <input
            type="search"
            placeholder="Search name, email, phone, company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Search contacts"
          />
        </div>
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Filter by tag
            </span>
            <ContactTags tags={allTags} active={activeTags} onToggle={toggleTag} />
          </div>
        )}
      </div>

      {loading ? (
        <ContactsSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <ContactsGrid
          contacts={filtered}
          activeTags={activeTags}
          onTagFilter={toggleTag}
          onFavoriteToggle={handleFavoriteToggle}
          onSelect={setDrawerContact}
          onEdit={(contact) => {
            setDrawerContact(null);
            setFormContact(contact);
            setOpenForm(true);
          }}
          onDelete={handleDelete}
        />
      )}

      {drawerContact && (
        <ContactDetailDrawer
          contact={drawerContact}
          onClose={() => setDrawerContact(null)}
          onEdit={(contact) => {
            setDrawerContact(null);
            setFormContact(contact);
            setOpenForm(true);
          }}
          onDelete={handleDelete}
        />
      )}

      {openForm && (
        <ContactForm
          contact={formContact}
          onSave={handleSave}
          onClose={() => {
            setOpenForm(false);
            setFormContact(null);
          }}
        />
      )}
    </div>
  );
}

function ContactsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading contacts"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse"
    >
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-background p-4">
          <div className="h-8 w-32 rounded bg-gray-200 mb-2" />
          <div className="h-4 w-full rounded bg-gray-200 mb-1" />
          <div className="h-4 w-3/4 rounded bg-gray-200 mb-1" />
          <div className="h-4 w-1/2 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-border bg-background p-12 text-center">
      <LayoutGrid size={32} className="mx-auto mb-4 text-gray-300" />
      <h3 className="text-lg font-semibold">No contacts found</h3>
      <p className="text-muted">Try adjusting your search or tag filters.</p>
    </div>
  );
}
