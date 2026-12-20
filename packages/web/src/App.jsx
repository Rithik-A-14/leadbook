import { useState, useEffect } from 'react';
import api from './api/axios';
import { Shell, Header, Sidebar } from './components/layout/shell.jsx';
import Contacts from './pages/Contacts';
import Leads from './pages/Leads';
import Notes from './pages/Notes';
import Pipeline from './pages/Pipeline';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import MagicLinkVerify from './pages/MagicLinkVerify';

export default function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [route, setRoute] = useState(window.location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    setSidebarOpen(false);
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
    <Shell>
      <Header
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          route={route}
          onNavSelect={navigate}
        />
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 md:pl-64">
          <div className="max-w-5xl mx-auto">
            {route === '/contacts' ? (
              <Contacts />
            ) : route === '/leads' ? (
              <Leads />
            ) : route === '/deals' ? (
              <Pipeline />
            ) : route === '/notes' ? (
              <Notes />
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
    </Shell>
  );
}
