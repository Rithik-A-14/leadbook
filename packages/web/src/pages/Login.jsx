import BrandMark from '../components/ui/BrandMark.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';
import { useState } from 'react';
import { Github, MailIcon } from 'lucide-react';
import { authApi } from '../api/auth';

export default function Login() {
  const [mode, setMode] = useState('password'); // 'password' | 'magic'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [magicEmail, setMagicEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await authApi.register({ email, password });
      setError(null);
      setPassword('');
      setNotice('Account created. Please sign in.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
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

  const handleMagicLink = async (e) => {
    e.preventDefault();
    setError(null);
    setMagicLoading(true);
    try {
      await authApi.requestMagicLink(magicEmail);
      setSentEmail(magicEmail);
      setSent(true);
      setMagicEmail('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send magic link');
    } finally {
      setMagicLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/auth/oauth/${provider}`;
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 sm:p-6 relative">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col items-center text-center gap-2">
          <BrandMark label="Leadbook" size={32} className="text-xl" />
          <h1 className="text-base font-medium text-foreground">Sign in to your personal ledger</h1>
        </div>

        {!sent ? (
          <>
            {mode === 'password' ? (
              <>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-1">Password</label>
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  {notice && (
                    <p role="status" className="text-sm text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">{notice}</p>
                  )}
                  {error && (
                    <p role="alert" className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition"
                  >
                    {loading ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>

                <div className="relative flex justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border"></span>
                  </div>
                  <span className="relative bg-background px-4 text-xs font-semibold text-muted uppercase">
                    Or continue with
                  </span>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleOAuth('google')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border bg-background text-sm hover:bg-gray-50 transition"
                    aria-label="Sign in with Google"
                  >
                    <span className="text-xs font-semibold">G</span>
                    Google
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOAuth('github')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border bg-background text-sm hover:bg-gray-50 transition"
                    aria-label="Sign in with GitHub"
                  >
                    <Github size={16} /> GitHub
                  </button>
                </div>

                <p className="text-center text-sm text-muted">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={handleRegister}
                    className="text-primary-600 hover:text-primary-800 underline font-medium"
                  >
                    Create account
                  </button>
                </p>

                <div className="mt-6 border-t border-border pt-4">
                  <p className="text-sm text-muted mb-3">Or sign in with a magic link</p>
                  <form onSubmit={handleMagicLink} className="space-y-3">
                    <div>
                      <label htmlFor="magic-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
                      <input
                        id="magic-email"
                        type="email"
                        required
                        value={magicEmail}
                        onChange={(e) => setMagicEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="you@company.com"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={magicLoading}
                      className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition"
                    >
                      {magicLoading ? 'Sending…' : 'Send magic link'}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMode('password')}
                  className="text-sm text-muted hover:text-primary-600 underline"
                >
                  ← Back to password sign-in
                </button>
                <div className="text-center">
                  <MailIcon size={32} className="mx-auto text-primary-400 mb-3" />
                  <h2 className="text-lg font-semibold text-foreground">Magic Link</h2>
                  <p className="text-muted mb-6">
                    Enter your email and we’ll send you a one-time sign-in link.
                  </p>
                </div>
                {sent ? (
                  <div className="text-center">
                    <p className="text-emerald-600 text-sm font-medium mb-4">
                      Magic link sent to {email}. Check your inbox.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMode('password')}
                      className="text-sm text-primary-600 hover:text-primary-800 underline"
                    >
                      Back to sign in
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleMagicLink} className="space-y-3">
                    <div>
                      <label htmlFor="magic-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
                      <input
                        id="magic-email"
                        type="email"
                        required
                        value={magicEmail}
                        onChange={(e) => setMagicEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="you@company.com"
                      />
                    </div>
                    {error && (
                      <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>
                    )}
                    <button
                      type="submit"
                      disabled={magicLoading}
                      className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition"
                    >
                      {magicLoading ? 'Sending…' : 'Send magic link'}
                    </button>
                  </form>
                )}
              </>
            )}
          </>
        ) : (
          <div className="text-center" role="status">
            <h2 className="text-lg font-semibold text-foreground">Check your email</h2>
            <p className="text-muted mb-6">A magic link has been sent to {sentEmail || 'your inbox'}.</p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setSentEmail('');
                setMode('password');
              }}
              className="text-sm text-primary-600 hover:text-primary-800 underline"
            >
              Back to sign in
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
