import { useState, useEffect } from 'react';
import { Shell, Header, Sidebar } from './components/layout/shell.jsx';
import Contacts from './pages/Contacts';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Notes from './pages/Notes';
import Pipeline from './pages/Pipeline';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import MagicLinkVerify from './pages/MagicLinkVerify';

export default function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  // Public auth pages replace the shell entirely
  if (route === '/login') return <Login />;
  if (route === '/auth/callback') return <OAuthCallback />;
  if (route === '/magic-link/verify') return <MagicLinkVerify />;

  return (
    <Shell>
      <Header
        menuOpen={sidebarOpen}
        onMenuToggle={() => setSidebarOpen((open) => !open)}
      />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          route={route}
          onNavSelect={navigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="max-w-7xl mx-auto">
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
              <Dashboard />
            )}
          </div>
        </main>
      </div>
    </Shell>
  );
}
