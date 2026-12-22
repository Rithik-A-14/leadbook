import { useState, useEffect, useCallback } from 'react';
import { Shell, Header, Sidebar } from './components/layout/shell.jsx';
import CommandMenu from './components/ui/CommandMenu.jsx';
import { UndoToastProvider } from './components/ui/UndoToast.jsx';
import Contacts from './pages/Contacts';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Notes from './pages/Notes';
import Pipeline from './pages/Pipeline';
import Settings from './pages/Settings';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Privacy from './pages/Privacy';
import OAuthCallback from './pages/OAuthCallback';
import MagicLinkVerify from './pages/MagicLinkVerify';

function isEditableTarget(target) {
  if (!target) return false;
  const tag = target.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export default function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // #3 Command menu (Cmd+K / Ctrl+K) and #4 ignore shortcuts while typing
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (isEditableTarget(e.target) && !commandOpen) return;
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen]);

  const navigate = useCallback((href) => {
    const update = () => {
      window.history.pushState({}, '', href);
      setRoute(window.location.pathname);
      setSidebarOpen(false);
    };
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition === 'function' && !prefersReduced) {
      document.startViewTransition(update);
    } else {
      update();
    }
  }, []);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }, []);

  // Public auth & marketing pages replace the shell entirely
  const isAuthenticated =
    typeof window !== 'undefined' && Boolean(window.localStorage.getItem('token'));
  if (route === '/welcome') return <Landing />;
  if (route === '/privacy') return <Privacy />;
  if (route === '/login') return <Login />;
  if (route === '/auth/callback') return <OAuthCallback />;
  if (route === '/magic-link/verify') return <MagicLinkVerify />;
  if (route === '/' && !isAuthenticated) return <Landing />;

  return (
    <UndoToastProvider>
    <Shell>
      <CommandMenu
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigate}
        onSignOut={handleSignOut}
      />
      <div className="flex flex-1 min-h-screen w-full">
        <Sidebar
          route={route}
          onNavSelect={navigate}
          isOpen={sidebarOpen}
          expanded={sidebarExpanded}
          onToggleExpand={() => setSidebarExpanded((v) => !v)}
          onClose={() => setSidebarOpen(false)}
        />
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <Header
            onNavSelect={navigate}
            menuOpen={sidebarOpen}
            onMenuToggle={() => setSidebarOpen((open) => !open)}
            onOpenCommandMenu={() => setCommandOpen(true)}
          />
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8 min-w-0 bg-background">
            <div className="w-full">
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
              ) : route === '/settings' ? (
                <Settings />
              ) : (
                <Dashboard />
              )}
            </div>
          </main>
        </div>
      </div>
    </Shell>
    </UndoToastProvider>
  );
}
