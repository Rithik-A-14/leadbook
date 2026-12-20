import { AppError } from '../../utils/AppError.js';
import { pool } from '../../config/db.js';
import jwt from 'jsonwebtoken';
import { sendMagicLinkEmail } from '../../services/email.service.js';

const MAGIC_LINK_EXPIRY_MS = parseInt(process.env.MAGIC_LINK_EXPIRY_MS || '900000', 10);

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

const GENERIC_MAGIC_LINK_MESSAGE = 'If that email exists, a magic link has been sent.';

export async function requestMagicLink({ email }) {
  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase().normalize('NFC');
  if (!normalizedEmail) {
    throw new AppError('Email is required', 400);
  }

  const result = await pool.query(
    'SELECT id, email FROM users WHERE email = $1',
    [normalizedEmail]
  );
  const user = result.rows[0];
  if (user) {
    const token = jwt.sign(
      { userId: user.id, email: user.email, type: 'magic-link' },
      process.env.MAGIC_LINK_SECRET || process.env.JWT_SECRET,
      { expiresIn: `${Math.round(MAGIC_LINK_EXPIRY_MS / 1000)}s` }
    );

    const magicLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/magic-link/verify?token=${token}`;
    await sendMagicLinkEmail(user.email, magicLink);
  }

  return { message: GENERIC_MAGIC_LINK_MESSAGE };
}

export async function verifyMagicLink({ token }) {
  if (!token) {
    throw new AppError('Missing magic-link token', 400);
  }

  let decoded;
  try {
    decoded = jwt.verify(
      token,
      process.env.MAGIC_LINK_SECRET || process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    );
  } catch (err) {
    throw new AppError('Invalid or expired magic-link token', 401);
  }

  if (decoded.type !== 'magic-link') {
    throw new AppError('Invalid token type', 400);
  }

  const tokens = signTokens(decoded.userId, decoded.email);
  return { ...tokens, magicLink: true };
}

export default { requestMagicLink, verifyMagicLink };
