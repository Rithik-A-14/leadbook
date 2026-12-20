import { Menu } from 'lucide-react';

export const Header = ({ onMenuToggle }) => {
  return (
    <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMenuToggle}
              className="md:hidden p-2 text-muted hover:text-foreground"
              aria-label="Toggle menu"
            >
              <Menu size={20} />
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

export const Sidebar = ({ route, onNavSelect }) => {
  const navItems = [
    { href: '/', label: 'Dashboard' },
    { href: '/leads', label: 'Leads' },
    { href: '/deals', label: 'Deals' },
    { href: '/contacts', label: 'Contacts' },
    { href: '/notes', label: 'Notes' },
    { href: '/tasks', label: 'Tasks' },
  ];

  return (
    <aside className="w-64 border-r border-border bg-background flex-shrink-0">
      <nav className="p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = route === item.href;
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                onNavSelect(item.href);
              }}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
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
      <div className="mt-6 p-4 border-t border-border">
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
          }}
          className="w-full px-4 py-2 rounded-lg border border-border text-sm text-rose-600 hover:bg-rose-50 transition"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
};

export const Shell = ({ children }) => {
  return <div className="min-h-screen bg-background text-foreground">{children}</div>;
};
