import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  CheckSquare,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  StickyNote,
  UserCircle2,
  Users,
  X,
  Briefcase,
} from 'lucide-react';
import { getModKeyLabel } from '../../lib/utils.js';
import BrandMark from '../ui/BrandMark.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Briefcase },
  { href: '/contacts', label: 'Contacts', icon: Users },
  { href: '/deals', label: 'Pipeline', icon: Kanban },
  { href: '/notes', label: 'Notes', icon: StickyNote },
  { href: '/tasks', label: 'Follow-ups', icon: CheckSquare },
];

function handleSignOut() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  window.location.href = '/login';
}

export const Header = ({ onNavSelect, onMenuToggle, menuOpen = false, onOpenCommandMenu }) => {
  const modKey = getModKeyLabel();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="fixed top-3 inset-x-0 md:left-[68px] z-20 px-3 sm:px-6 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full md:w-1/3 md:min-w-[380px] h-14 px-3 sm:px-4 rounded-full border border-border bg-surface/90 backdrop-blur shadow-lg flex items-center justify-between gap-3">
        {/* Left: mobile drawer toggle + brand */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onMenuToggle}
            className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="primary-sidebar"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
          <a
            href="/"
            onClick={(e) => {
              if (onNavSelect) {
                e.preventDefault();
                onNavSelect('/');
              }
            }}
            className="rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <BrandMark label="Leadbook" size={24} className="text-base" />
          </a>
        </div>

        {/* Right: global search + notifications + theme + profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={menuRef}>
          {onOpenCommandMenu && (
            <button
              type="button"
              onClick={onOpenCommandMenu}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 text-sm text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={`Open command menu (${modKey}K)`}
            >
              <Search size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden xl:inline-flex items-center rounded border border-border px-1.5 py-0.5 text-[11px] font-medium">
                {modKey}K
              </kbd>
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-border bg-surface text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <Bell size={16} aria-hidden="true" />
            </button>
            {notifOpen && (
              <div
                role="dialog"
                aria-label="Notifications"
                className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-surface p-4 shadow-lg z-30"
              >
                <p className="text-sm font-medium text-foreground">Notifications</p>
                <p className="mt-1 text-xs text-muted">You are all caught up. Check Follow-ups for due tasks.</p>
              </div>
            )}
          </div>

          <ThemeToggle className="!min-h-[40px] !min-w-[40px] !rounded-full" />

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-label="Profile menu"
              aria-expanded={profileOpen}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-border bg-surface text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <UserCircle2 size={18} aria-hidden="true" />
            </button>
            {profileOpen && (
              <div
                role="menu"
                aria-label="Profile options"
                className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-lg z-30"
              >
                <a
                  href="/settings"
                  role="menuitem"
                  onClick={(e) => {
                    if (onNavSelect) {
                      e.preventDefault();
                      onNavSelect('/settings');
                    }
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle"
                >
                  <Settings size={15} aria-hidden="true" />
                  Settings
                </a>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-600 hover:bg-rose-500/10"
                >
                  <LogOut size={15} aria-hidden="true" />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export const Sidebar = ({
  route,
  onNavSelect,
  isOpen = false,
  expanded = false,
  onToggleExpand,
  onClose,
}) => {
  return (
    <aside
      id="primary-sidebar"
      className={`fixed inset-y-0 left-0 z-50 w-64 ${
        expanded ? 'md:w-56' : 'md:w-[68px]'
      } border-r border-border bg-surface flex flex-col justify-between transition-all duration-200 ease-in-out md:sticky md:top-0 md:h-screen md:translate-x-0 md:flex-shrink-0 ${
        isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
      }`}
    >
      {/* Mobile drawer header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-border md:hidden">
        <BrandMark label="Leadbook" size={24} className="text-base" />
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Close menu"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Desktop expand/collapse header */}
      <div className="hidden md:flex items-center justify-between h-16 px-3 border-b border-border">
        {expanded && (
          <BrandMark label="Leadbook" size={22} className="text-sm pl-1" />
        )}
        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary-500 ${
            expanded ? '' : 'mx-auto'
          }`}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Top-aligned icon rail / expanded sidebar */}
      <nav
        className={`flex-1 flex flex-col justify-start gap-1 p-3 ${
          expanded ? 'md:items-stretch' : 'md:items-center'
        }`}
        aria-label="Primary navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = route === item.href;
          return (
            <a
              key={item.href}
              href={item.href}
              title={expanded ? undefined : item.label}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavSelect(item.href);
              }}
              className={`group relative min-h-[44px] ${
                expanded ? 'md:w-full md:px-3 md:justify-start' : 'md:w-[44px] md:px-0 md:justify-center'
              } flex items-center gap-3 px-3 rounded-xl text-sm transition focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                isActive
                  ? 'bg-gradient-to-br from-sky-500 to-sky-600 text-white shadow-sm'
                  : 'text-muted hover:text-foreground hover:bg-surface-subtle'
              }`}
            >
              <Icon size={18} aria-hidden="true" className="shrink-0" />
              <span className={`font-medium ${expanded ? '' : 'md:sr-only'}`}>{item.label}</span>
              {!expanded && (
                <span
                  role="tooltip"
                  className="pointer-events-none hidden md:group-hover:inline-flex absolute left-full ml-3 z-40 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-md"
                >
                  {item.label}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {/* Bottom anchored Settings + Log out */}
      <div
        className={`p-3 border-t border-border flex flex-col gap-1 ${
          expanded ? 'md:items-stretch' : 'md:items-center'
        }`}
      >
        <a
          href="/settings"
          title={expanded ? undefined : 'Settings'}
          aria-label="Settings"
          aria-current={route === '/settings' ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault();
            onNavSelect('/settings');
          }}
          className={`group relative min-h-[44px] ${
            expanded ? 'md:w-full md:px-3 md:justify-start' : 'md:w-[44px] md:px-0 md:justify-center'
          } flex items-center gap-3 px-3 rounded-xl text-sm transition focus:outline-none focus:ring-2 focus:ring-primary-500 ${
            route === '/settings'
              ? 'bg-gradient-to-br from-sky-500 to-sky-600 text-white shadow-sm'
              : 'text-muted hover:text-foreground hover:bg-surface-subtle'
          }`}
        >
          <Settings size={18} aria-hidden="true" className="shrink-0" />
          <span className={`font-medium ${expanded ? '' : 'md:sr-only'}`}>Settings</span>
          {!expanded && (
            <span
              role="tooltip"
              className="pointer-events-none hidden md:group-hover:inline-flex absolute left-full ml-3 z-40 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-md"
            >
              Settings
            </span>
          )}
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          title={expanded ? undefined : 'Log out'}
          aria-label="Log out"
          className={`group relative min-h-[44px] ${
            expanded ? 'md:w-full md:px-3 md:justify-start' : 'md:w-[44px] md:px-0 md:justify-center'
          } w-full flex items-center gap-3 px-3 rounded-xl text-sm text-rose-600 hover:bg-rose-500/10 transition focus:outline-none focus:ring-2 focus:ring-rose-500`}
        >
          <LogOut size={18} aria-hidden="true" className="shrink-0" />
          <span className={`font-medium ${expanded ? '' : 'md:sr-only'}`}>Log out</span>
          {!expanded && (
            <span
              role="tooltip"
              className="pointer-events-none hidden md:group-hover:inline-flex absolute left-full ml-3 z-40 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-md"
            >
              Log out
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};

export const Shell = ({ children }) => {
  return <div className="min-h-screen flex flex-col bg-background text-foreground">{children}</div>;
};
