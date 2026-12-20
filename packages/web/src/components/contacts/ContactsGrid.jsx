import { Star, Edit2, Trash2 } from 'lucide-react';
import ContactTags from './ContactTags';

/**
 * ContactCard renders a single contact card inside the grid.
 * Clicking the card opens the detail drawer; the star and action buttons
 * stop propagation so they don't also open the drawer.
 */
function ContactCard({
  contact,
  activeTags,
  onTagFilter,
  onFavoriteToggle,
  onSelect,
  onEdit,
  onDelete,
}) {
  const initials = (contact.name ?? '')
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article
      className="rounded-lg border border-border bg-background p-4 shadow-sm hover:shadow-md transition cursor-pointer"
      onClick={() => onSelect(contact)}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold">
            {initials}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold leading-tight truncate" title={contact.name ?? ''}>
              {contact.name}
            </h3>
            <p className="text-xs text-muted truncate" title={contact.company ?? ''}>
              {contact.company ?? '—'}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label={contact.favorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={(event) => {
            event.stopPropagation();
            onFavoriteToggle(contact.id, contact.favorite);
          }}
          className={`rounded p-1.5 transition ${
            contact.favorite
              ? 'text-yellow-400 bg-yellow-50'
              : 'text-gray-400 hover:text-yellow-400'
          }`}
        >
          <Star size={16} fill={contact.favorite ? 'currentColor' : 'none'} stroke={contact.favorite ? undefined : 1.5} />
        </button>
      </div>

      {contact.email && (
        <p className="text-sm text-muted mb-2 truncate" title={contact.email}>
          {contact.email}
        </p>
      )}
      {contact.phone && (
        <p className="text-sm text-muted mb-3 truncate" title={contact.phone}>
          {contact.phone}
        </p>
      )}

      <div className="mb-3">
        <ContactTags tags={contact.tags ?? []} active={activeTags} onToggle={onTagFilter} />
      </div>

      <footer className="flex items-center justify-between pt-3 border-t border-border">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(contact);
          }}
          className="text-xs font-medium text-primary-600 hover:underline"
        >
          <Edit2 size={14} className="mr-1.5" /> Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(contact.id);
          }}
          className="text-xs font-medium text-red-600 hover:underline"
        >
          <Trash2 size={14} className="mr-1.5" /> Delete
        </button>
      </footer>
    </article>
  );
}

/**
 * ContactsGrid renders the taggable contact card grid.
 * Favorites are pinned to the top, then newest first.
 */
export default function ContactsGrid({
  contacts = [],
  activeTags = [],
  onTagFilter,
  onFavoriteToggle,
  onSelect,
  onEdit,
  onDelete,
}) {
  const sorted = [...contacts].sort((a, b) => {
    if (a.favorite === b.favorite) {
      return new Date(b.created_at) - new Date(a.created_at);
    }
    return b.favorite - a.favorite;
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sorted.map((contact) => (
        <ContactCard
          key={contact.id}
          contact={contact}
          activeTags={activeTags}
          onTagFilter={onTagFilter}
          onFavoriteToggle={onFavoriteToggle}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
