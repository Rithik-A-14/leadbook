import { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, ShieldCheck, Sparkles, Trash2, User } from 'lucide-react';
import { authApi } from '../api/auth';
import { formatDate } from '../lib/utils.js';

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [company, setCompany] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);
  const [pwError, setPwError] = useState(null);

  const [aiStatus, setAiStatus] = useState({ loading: true, connected: false, model: null });

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((res) => {
        if (!active) return;
        const user = res.data?.user || res.data;
        setProfile(user);
        setDisplayName(user?.display_name || '');
        setCompany(user?.company || '');
        setAvatarUrl(user?.avatar_url || '');
      })
      .catch(() => {});

    authApi
      .aiStatus()
      .then((res) => {
        if (!active) return;
        setAiStatus({ loading: false, ...res.data });
      })
      .catch(() => {
        if (!active) return;
        setAiStatus({ loading: false, connected: false, model: 'Unavailable' });
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await authApi.updateProfile({ displayName, company, avatarUrl });
      setProfile(res.data?.user || profile);
      setProfileMsg('Profile saved.');
    } catch (err) {
      setProfileMsg(err.response?.data?.error || err.message || 'Could not save profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwMsg(null);

    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setPwSaving(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwMsg('Password updated successfully.');
    } catch (err) {
      setPwError(err.response?.data?.error || err.message || 'Could not update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeletingAccount(true);
    try {
      await authApi.deleteAccount();
      localStorage.clear();
      window.location.href = '/welcome';
    } catch (err) {
      setDeleteError(err.response?.data?.error || err.message || 'Could not delete account.');
      setDeletingAccount(false);
    }
  };

  return (
    <div className="w-full max-w-5xl pb-12 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-sm text-muted mt-1">
          Manage your profile, password, AI integration, and account details.
        </p>
      </div>

      {/* 1. Profile Section */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 mb-4">
          <User size={18} className="text-muted" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-foreground">Profile</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block text-sm font-medium text-foreground mb-1">
              Display name
            </label>
            <input
              id="settings-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label htmlFor="settings-company" className="block text-sm font-medium text-foreground mb-1">
              Company
            </label>
            <input
              id="settings-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Studio Mercer"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label htmlFor="settings-email" className="block text-sm font-medium text-foreground mb-1">
              Email (locked)
            </label>
            <input
              id="settings-email"
              type="email"
              value={profile?.email || ''}
              disabled
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-surface-subtle text-muted cursor-not-allowed"
            />
          </div>
          <div>
            <label htmlFor="settings-avatar" className="block text-sm font-medium text-foreground mb-1">
              Avatar URL
            </label>
            <input
              id="settings-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="md:col-span-2 flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={profileSaving}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition"
            >
              {profileSaving ? 'Saving…' : 'Save profile'}
            </button>
            {profileMsg && (
              <span role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
                {profileMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* 2. Security Section */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={18} className="text-muted" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-foreground">Security</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pw-current" className="block text-sm font-medium text-foreground mb-1">
              Current password
            </label>
            <input
              id="pw-current"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-sm font-medium text-foreground mb-1">
              New password
            </label>
            <input
              id="pw-new"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label htmlFor="pw-confirm" className="block text-sm font-medium text-foreground mb-1">
              Confirm password
            </label>
            <input
              id="pw-confirm"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="md:col-span-3 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={pwSaving}
              className="min-h-[44px] px-5 py-2 rounded-lg border border-border bg-surface text-foreground text-sm font-medium hover:bg-surface-subtle disabled:opacity-60 transition"
            >
              {pwSaving ? 'Updating…' : 'Update password'}
            </button>
            {pwError && (
              <span role="alert" className="text-sm text-rose-600">
                {pwError}
              </span>
            )}
            {pwMsg && (
              <span role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
                {pwMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* 3. AI Integration Card */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-foreground">AI Integration</h2>
          </div>
          {aiStatus.loading ? (
            <span className="text-xs text-muted" role="status">Checking…</span>
          ) : aiStatus.connected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={14} aria-hidden="true" />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300">
              Not connected
            </span>
          )}
        </div>
        <p className="mt-3 text-sm text-muted">
          Provider: Google Gemini · Active model:{' '}
          <span className="font-medium text-foreground">{aiStatus.model || 'gemini-2.0-flash'}</span>
        </p>
        {!aiStatus.loading && !aiStatus.connected && (
          <p className="mt-1 text-xs text-muted">
            Set <code className="px-1 py-0.5 rounded bg-surface-subtle">GEMINI_API_KEY</code> on the server to enable live AI summaries, email drafts, and pipeline insights.
          </p>
        )}
      </section>

      {/* 4. Account Card */}
      <section className="rounded-2xl border border-border bg-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Account</h2>
            <p className="mt-1 text-sm text-muted">
              Role: <span className="text-foreground font-medium">Owner</span> · Member since{' '}
              <span className="text-foreground font-medium tabular-nums">
                {profile?.created_at ? formatDate(profile.created_at) : '—'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-border text-sm font-medium text-rose-600 hover:bg-rose-500/10 transition"
          >
            <LogOut size={16} aria-hidden="true" />
            Log out
          </button>
        </div>

        <div className="border-t border-border pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Delete account</h3>
            <p className="mt-1 text-xs text-muted">
              Permanently delete your account and all owned leads, contacts, deals, notes, and tasks. This cannot be undone.
            </p>
            {deleteError && (
              <p role="alert" className="mt-2 text-xs text-rose-600">
                {deleteError}
              </p>
            )}
          </div>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setConfirmDelete(true);
              }}
              className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-rose-500/40 text-sm font-medium text-rose-600 hover:bg-rose-500/10 transition"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete account
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setDeleteError(null);
                }}
                disabled={deletingAccount}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-border bg-surface text-sm font-medium text-foreground hover:bg-surface-subtle disabled:opacity-60 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-60 transition"
              >
                <Trash2 size={16} aria-hidden="true" />
                {deletingAccount ? 'Deleting…' : 'Confirm delete'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
