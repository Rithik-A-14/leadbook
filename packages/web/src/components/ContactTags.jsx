import { useCallback } from 'react';

/**
 * ContactTags renders a set of tag chips.
 *
 * - On a contact card: tags are clickable and call `onToggle(tag)` to filter
 *   the grid by that tag.
 * - As a filter bar: pass `active` (currently selected tags) so selected chips
 *   are highlighted with the primary sky-blue color.
 */
export default function ContactTags({ tags = [], active = [], onToggle, className = '' }) {
  const handleClick = useCallback(
    (tag) => {
      if (onToggle) onToggle(tag);
    },
    [onToggle]
  );

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => {
        const selected = active.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => handleClick(tag)}
            aria-pressed={selected}
            className={`px-2.5 py-1 rounded text-xs font-medium border transition ${
              selected
                ? 'bg-primary-100 text-primary-900 border-primary-200'
                : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
            }`}
          >
            #{tag}
          </button>
        );
      })}
    </div>
  );
}
