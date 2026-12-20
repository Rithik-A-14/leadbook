import { AppError } from '../../utils/AppError.js';
import { pool } from '../../config/db.js';
import jwt from 'jsonwebtoken';

const PROVIDERS = new Set(['google', 'github']);

function signTokens(userId, email) {
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
  );
  const refreshToken = jwt.sign(
    { userId, email },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
  return { accessToken, refreshToken };
}

async function findOrCreateOAuthUser({ email, provider, providerId }) {
  if (!email) {
    throw new AppError('Provider did not return an email', 400);
  }

  let result = await pool.query(
    'SELECT id, email FROM users WHERE email = $1',
    [email]
  );
  let user = result.rows[0];

  if (!user) {
    result = await pool.query(
      `INSERT INTO users (email, provider, provider_id)
       VALUES ($1, $2, $3)
       RETURNING id, email`,
      [email, provider, providerId || null]
    );
    user = result.rows[0];
  } else if (!user.provider || user.provider === 'email') {
    await pool.query(
      'UPDATE users SET provider = $1, provider_id = $2 WHERE id = $3',
      [provider, providerId || null, user.id]
    );
  }

  return user;
}

async function exchangeGoogleCode(code) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:4000'}/auth/oauth/google/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code, client_id: clientId, client_secret: clientSecret,
      redirect_uri: redirectUri, grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) {
    throw new AppError('Google token exchange failed', 400);
  }
  const tokenData = await tokenRes.json();

  const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) {
    throw new AppError('Google userinfo fetch failed', 400);
  }
  const userInfo = await userRes.json();

  return {
    id: userInfo.id,
    email: userInfo.email,
  };
}

async function exchangeGitHubCode(code) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:4000'}/auth/oauth/github/callback`;

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams({
      code, client_id: clientId, client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) {
    throw new AppError('GitHub token exchange failed', 400);
  }
  const tokenData = await tokenRes.json();

  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'Custom-CRM',
    },
  });
  if (!userRes.ok) {
    throw new AppError('GitHub user fetch failed', 400);
  }
  const userInfo = await userRes.json();

  const emailRes = await fetch('https://api.github.com/user/emails', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'Custom-CRM',
    },
  });
  let email = userInfo.email;
  if (emailRes.ok) {
    const emails = await emailRes.json();
    const primary = emails.find((e) => e.primary);
    if (primary) email = primary.email;
  }

  return {
    id: String(userInfo.id),
    email,
  };
}

export async function oauthRedirect({ provider }) {
  if (!PROVIDERS.has(provider)) {
    throw new AppError(`Unsupported provider: ${provider}`, 400);
  }

  const clientId = provider === 'google'
    ? process.env.GOOGLE_CLIENT_ID
    : process.env.GITHUB_CLIENT_ID;
  const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:4000'}/auth/oauth/${provider}/callback`;
  const scope = provider === 'google'
    ? 'openid email profile'
    : 'read:user user:email';

  if (provider === 'google') {
    return `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(clientId)}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scope)}&` +
      `access_type=offline&prompt=consent`;
  }

  return `https://github.com/login/oauth/authorize?` +
    `client_id=${encodeURIComponent(clientId)}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `scope=${encodeURIComponent(scope)}`;
}

export async function oauthCallback({ provider, code, error: oauthError }) {
  if (oauthError) {
    throw new AppError(`OAuth error: ${oauthError}`, 400);
  }
  if (!code) {
    throw new AppError('Missing authorization code', 400);
  }

  let profile;
  if (provider === 'google') {
    profile = await exchangeGoogleCode(code);
  } else {
    profile = await exchangeGitHubCode(code);
  }

  const user = await findOrCreateOAuthUser({
    email: profile.email,
    provider,
    providerId: profile.id,
  });

  const tokens = signTokens(user.id, user.email);
  return { provider, ...tokens };
}

export default { oauthRedirect, oauthCallback };
