import { Menu, X } from 'lucide-react';

export const Header = ({ onMenuToggle, menuOpen = false }) => {
  return (
    <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMenuToggle}
              className="md:hidden p-2 rounded-lg text-muted hover:text-foreground hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="primary-sidebar"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="text-xl font-bold text-primary-600 tracking-tight">
              Custom CRM
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export const Sidebar = ({ route, onNavSelect, isOpen = false, onClose }) => {
  const navItems = [
    { href: '/', label: 'Dashboard' },
    { href: '/leads', label: 'Leads' },
    { href: '/deals', label: 'Deals' },
    { href: '/contacts', label: 'Contacts' },
    { href: '/notes', label: 'Notes' },
    { href: '/tasks', label: 'Tasks' },
  ];

  return (
    <aside
      id="primary-sidebar"
      className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-background flex flex-col justify-between transition-transform duration-200 ease-in-out md:static md:translate-x-0 md:flex-shrink-0 ${
        isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
      }`}
    >
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-border md:hidden">
          <span className="text-sm font-semibold text-muted uppercase tracking-wider">
            Menu
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="p-4 space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = route === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavSelect(item.href);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  isActive
                    ? 'bg-primary-100 text-primary-900'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="font-medium">{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-border">
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
          }}
          className="w-full px-4 py-2 rounded-lg border border-border text-sm text-rose-600 hover:bg-rose-50 transition focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
};

export const Shell = ({ children }) => {
  return <div className="min-h-screen flex flex-col bg-background text-foreground">{children}</div>;
};
