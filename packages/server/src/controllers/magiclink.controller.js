import { AppError } from '../utils/AppError.js';
import { pool } from '../config/db.js';
import jwt from 'jsonwebtoken';
import { sendMagicLinkEmail } from '../services/email.service.js';

const MAGIC_LINK_EXPIRY_MS = parseInt(process.env.MAGIC_LINK_EXPIRY_MS || '900000', 10); // 15 min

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

export async function requestMagicLinkCtrl(req, res) {
  const { email } = req.body;

  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required', 400);
  }

  // Ensure user exists (create if not)
  let result = await pool.query(
    'SELECT id, email FROM users WHERE email = $1',
    [email]
  );
  let user = result.rows[0];
  if (!user) {
    result = await pool.query(
      `INSERT INTO users (email, provider)
       VALUES ($1, 'email')
       RETURNING id, email`,
      [email]
    );
    user = result.rows[0];
  }

  // Generate magic-link token
  const token = jwt.sign(
    { userId: user.id, email: user.email, type: 'magic-link' },
    process.env.MAGIC_LINK_SECRET || process.env.JWT_SECRET,
    { expiresIn: `${Math.round(MAGIC_LINK_EXPIRY_MS / 1000)}s` }
  );

  // Send magic link (mock email service logs to console)
  const magicLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/magic-link/verify?token=${token}`;
  await sendMagicLinkEmail(email, magicLink);

  res.status(200).json({ message: 'Magic link sent', email });
}

export async function verifyMagicLinkCtrl(req, res) {
  const { token } = req.query;

  if (!token) {
    throw new AppError('Missing magic-link token', 400);
  }

  let decoded;
  try {
    decoded = jwt.verify(
      token,
      process.env.MAGIC_LINK_SECRET || process.env.JWT_SECRET
    );
  } catch (err) {
    throw new AppError('Invalid or expired magic-link token', 401);
  }

  if (decoded.type !== 'magic-link') {
    throw new AppError('Invalid token type', 400);
  }

  const tokens = signTokens(decoded.userId, decoded.email);

  const frontendUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
  const url = new URL(frontendUrl);
  url.searchParams.set('accessToken', tokens.accessToken);
  url.searchParams.set('refreshToken', tokens.refreshToken);
  url.searchParams.set('magicLink', 'true');
  res.redirect(url.toString());
}
