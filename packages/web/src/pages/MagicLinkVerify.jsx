import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function MagicLinkVerify() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      window.location.href = '/login?error=missing_token';
      return;
    }

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    fetch(`${baseUrl}/auth/magic-link/verify?token=${encodeURIComponent(token)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Invalid or expired magic link');
        return res.json();
      })
      .then(() => {
        // The backend redirects, but if called via fetch we need to handle tokens.
        // Fallback: backend sets tokens via redirect, so just go to dashboard.
        window.location.href = '/';
      })
      .catch((err) => {
        window.location.href = `/login?error=${encodeURIComponent(err.message)}`;
      });
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="mx-auto w-8 h-8 animate-spin text-primary-600 mb-3" />
        <p className="text-muted">Verifying magic link…</p>
      </div>
    </div>
  );
}
