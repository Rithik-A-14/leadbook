import { useState, useEffect } from 'react';
import api from './api/axios';
import Contacts from './pages/Contacts';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import MagicLinkVerify from './pages/MagicLinkVerify';

const NavLink = ({ children, href, active, onClick }) => (
  <a
    href={href}
    onClick={onClick}
    className={`block px-3 py-2 text-sm rounded-md transition ${
      active
        ? 'bg-primary-100 text-primary-900'
        : 'text-gray-700 hover:bg-gray-100'
    }`}
  >
    {children}
  </a>
);

export default function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [route, setRoute] = useState(window.location.pathname);

  useEffect(() => {
    api
      .get('/health')
      .then((res) => {
        setHealth(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (href) => {
    window.history.pushState({}, '', href);
    setRoute(window.location.pathname);
  };

  const status = loading
    ? 'checking…'
    : error
      ? `error (${error})`
      : health?.status ?? 'unknown';

  // Public auth pages replace the shell entirely
  if (route === '/login') return <Login />;
  if (route === '/auth/callback') return <OAuthCallback />;
  if (route === '/magic-link/verify') return <MagicLinkVerify />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-primary-600 tracking-tight">
                Custom CRM
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1 text-sm text-muted">
              <span>API health:</span>
              <span
                className={`font-medium ${
                  loading
                    ? 'text-muted'
                    : error || health?.status !== 'ok'
                    ? 'text-red-600'
                    : 'text-emerald-600'
                }`}
              >
                {status}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r border-border bg-gray-50 flex-shrink-0 hidden md:block">
          <nav className="p-4 space-y-1">
            <NavLink href="/" active={route === '/'} onClick={() => navigate('/')}>
              Dashboard
            </NavLink>
            <NavLink href="/leads" active={route === '/leads'} onClick={() => navigate('/leads')}>
              Leads
            </NavLink>
            <NavLink href="/deals" active={route === '/deals'} onClick={() => navigate('/deals')}>
              Deals
            </NavLink>
            <NavLink href="/contacts" active={route === '/contacts'} onClick={() => navigate('/contacts')}>
              Contacts
            </NavLink>
            <NavLink href="/tasks" active={route === '/tasks'} onClick={() => navigate('/tasks')}>
              Tasks
            </NavLink>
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

        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="max-w-5xl mx-auto">
            {route === '/contacts' ? (
              <Contacts />
            ) : route === '/leads' ? (
              <Leads />
            ) : route === '/deals' ? (
              <Pipeline />
            ) : route === '/tasks' ? (
              <Tasks />
            ) : (
              <>
                <h1 className="text-2xl font-bold tracking-tight mb-2">
                  Foundation — F0
                </h1>
                <p className="text-muted mb-6">
                  React 19 + Vite + Tailwind v4 shell is ready. Health check
                  status is polled from the backend.
                </p>

                <div className="rounded-xl border border-border bg-background p-6 shadow-sm">
                  <h2 className="text-lg font-semibold mb-4">Health Check</h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-muted text-sm">Status</span>
                      <span
                        className={`font-medium ${
                          loading
                            ? 'text-muted'
                            : error || health?.status !== 'ok'
                            ? 'text-red-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted text-sm">Source</span>
                      <span className="text-sm text-muted">
                        {import.meta.env.VITE_API_URL || 'http://localhost:5000'}
                      </span>
                    </div>
                  </dl>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
