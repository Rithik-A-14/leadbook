import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { getModKeyLabel } from '../../lib/utils.js';

export default function CommandMenu({ open, onClose, onNavigate, onSignOut }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const modKey = getModKeyLabel();

  const actions = useMemo(
    () => [
      { id: 'dashboard', label: 'Dashboard', section: 'Pages', shortcut: 'G D', run: () => onNavigate('/') },
      { id: 'leads', label: 'Leads', section: 'Pages', shortcut: 'G L', run: () => onNavigate('/leads') },
      { id: 'deals', label: 'Deals / Pipeline', section: 'Pages', shortcut: 'G P', run: () => onNavigate('/deals') },
      { id: 'contacts', label: 'Contacts', section: 'Pages', shortcut: 'G C', run: () => onNavigate('/contacts') },
      { id: 'notes', label: 'Notes', section: 'Pages', shortcut: 'G N', run: () => onNavigate('/notes') },
      { id: 'tasks', label: 'Follow-ups', section: 'Pages', shortcut: 'G T', run: () => onNavigate('/tasks') },
      { id: 'settings', label: 'Settings', section: 'Account', shortcut: 'G S', run: () => onNavigate('/settings') },
      { id: 'welcome', label: 'Landing page', section: 'Public', shortcut: null, run: () => onNavigate('/welcome') },
      { id: 'signout', label: 'Sign out', section: 'Account', shortcut: null, run: onSignOut },
    ],
    [onNavigate, onSignOut]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.section.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (filtered.length ? (idx + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) =>
        filtered.length ? (idx - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search size={18} className="text-muted shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a page or action..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">
            Esc
          </kbd>
        </div>
        <ul className="max-h-72 overflow-y-auto p-2" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted">No matching commands.</li>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full min-h-[44px] flex items-center justify-between rounded-lg px-3 py-2 text-sm text-left transition ${
                      selected
                        ? 'bg-primary-100 text-primary-900'
                        : 'text-foreground hover:bg-gray-100'
                    }`}
                  >
                    <span>
                      <span className="font-medium">{item.label}</span>
                      <span className="ml-2 text-xs text-muted">{item.section}</span>
                    </span>
                    {item.shortcut && (
                      <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-xs text-muted">
          <span>Use arrows to move, Enter to select</span>
          <span className="hidden sm:inline">{modKey}K to toggle</span>
        </div>
      </div>
    </div>
  );
}
