import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function OAuthCallback() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const provider = params.get('provider');
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    const error = params.get('error');

    if (error) {
      window.location.href = `/login?oauth_error=${encodeURIComponent(error)}`;
      return;
    }

    if (accessToken && refreshToken && provider) {
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      window.location.href = `/`;
    } else {
      window.location.href = '/login?oauth_error=missing_tokens';
    }
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="mx-auto w-8 h-8 animate-spin text-primary-600 mb-3" />
        <p className="text-muted">Signing in with OAuth…</p>
      </div>
    </div>
  );
}
