import { useState } from 'react';
import { Kanban, ShieldCheck, Sparkles } from 'lucide-react';
import { authApi } from '../api/auth';
import BrandMark from '../components/ui/BrandMark.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';

const DEMO_EMAIL = 'demo@leadbook.local';
const DEMO_PASSWORD = 'LeadbookDemo!2026';

const VALUE_PROPS = [
  {
    icon: Kanban,
    title: 'Visual pipeline',
    description: 'Track every deal from New to Won with saved stage order.',
  },
  {
    icon: Sparkles,
    title: 'AI lead scoring',
    description: 'Generate executive summaries, risk scores, and follow-up drafts with Gemini.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure auth',
    description: 'JWT sessions, bcrypt password hashing, and strict tenant isolation.',
  },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setError(null);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setNotice('Demo credentials filled. Click Sign in to explore the seeded workspace.');
  };

  return (
    <main className="min-h-screen w-full bg-background text-foreground grid grid-cols-1 lg:grid-cols-2">
      {/* Left Panel: Branded Showcase */}
      <section
        aria-label="Product overview"
        className="relative hidden lg:flex flex-col justify-between overflow-hidden border-r border-border bg-[#0c0e11] text-[#f4f4f2] p-12 xl:p-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl motion-safe:animate-pulse"
          style={{ animationDuration: '8s' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl motion-safe:animate-pulse"
          style={{ animationDuration: '10s' }}
        />

        <div className="relative z-10">
          <a href="/welcome" className="inline-flex rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
            <BrandMark label="Leadbook" size={30} className="text-lg [&_span]:text-[#f4f4f2]" />
          </a>
        </div>

        <div className="relative z-10 max-w-lg">
          <h2 className="text-3xl xl:text-4xl font-medium tracking-[-0.03em] leading-[1.12] text-[#f4f4f2]">
            Close more deals with an AI copilot in your pipeline.
          </h2>
          <ul className="mt-10 space-y-6">
            {VALUE_PROPS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-amber-400">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-medium text-[#f4f4f2]">{title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-[#9ca3af]">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-[#9ca3af]">
          Every client, conversation, and follow-up in one personal ledger.
        </div>
      </section>

      {/* Right Panel: Sign-In Form */}
      <section className="relative flex flex-col items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <a href="/welcome" className="inline-flex">
              <BrandMark label="Leadbook" size={30} className="text-lg" />
            </a>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
              Sign in to Leadbook
            </h1>
            <p className="mt-1 text-sm text-muted">
              Enter your credentials or launch the pre-populated demo workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleFillDemo}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-lg border border-primary-500/40 bg-primary-500/10 px-4 py-2 text-sm font-medium text-foreground hover:bg-primary-500/20 transition focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <Sparkles size={16} className="text-[var(--accent)]" aria-hidden="true" />
            Try the demo account
          </button>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
