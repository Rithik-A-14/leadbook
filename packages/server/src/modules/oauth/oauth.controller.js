import { oauthRedirect, oauthCallback } from './oauth.service.js';

export async function oauthRedirectCtrl(req, res) {
  const { provider } = req.params;
  const url = await oauthRedirect({ provider });
  res.redirect(url);
}

export async function oauthCallbackCtrl(req, res) {
  const { provider } = req.params;
  const { code, error } = req.query;
  const tokens = await oauthCallback({ provider, code, error });

  const frontendUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback`;
  const url = new URL(frontendUrl);
  url.searchParams.set('provider', provider);
  url.searchParams.set('accessToken', tokens.accessToken);
  url.searchParams.set('refreshToken', tokens.refreshToken);
  res.redirect(url.toString());
}

export default { oauthRedirectCtrl, oauthCallbackCtrl };
