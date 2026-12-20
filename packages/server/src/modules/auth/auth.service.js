import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { config } from '../../config/env.js';

const ACCESS_EXPIRY = config.jwtAccessExpiry || '15m';
const REFRESH_EXPIRY = config.jwtRefreshExpiry || '7d';
const MIN_PASSWORD_BYTES = 8;
const MAX_PASSWORD_BYTES = 72;

export function normalizeEmail(email) {
  if (typeof email !== 'string') {
    throw new AppError('Email is required', 400);
  }
  const normalized = email.trim().toLowerCase().normalize('NFC');
  if (!normalized) {
    throw new AppError('Email is required', 400);
  }
  return normalized;
}

export function validatePassword(password, label = 'Password') {
  if (typeof password !== 'string') {
    throw new AppError(`${label} is required`, 400);
  }
  const byteLength = Buffer.byteLength(password, 'utf8');
  if (byteLength < MIN_PASSWORD_BYTES) {
    throw new AppError(`${label} must be at least ${MIN_PASSWORD_BYTES} bytes`, 400);
  }
  if (byteLength > MAX_PASSWORD_BYTES) {
    throw new AppError(`${label} must be at most ${MAX_PASSWORD_BYTES} bytes`, 400);
  }
}

function signTokens(userId) {
  const accessToken = jwt.sign({ userId }, config.jwtSecret, { expiresIn: ACCESS_EXPIRY });
  const refreshToken = jwt.sign({ userId }, config.jwtRefreshSecret, { expiresIn: REFRESH_EXPIRY });
  return { accessToken, refreshToken };
}

export async function register({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  validatePassword(password, 'Password');

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rowCount > 0) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
  const result = await pool.query(
    'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
    [normalizedEmail, passwordHash]
  );

  const user = result.rows[0];
  const tokens = signTokens(user.id);
  return { user: { id: user.id, email: user.email }, ...tokens };
}

export async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email);

  const result = await pool.query(
    'SELECT id, email, password_hash FROM users WHERE email = $1',
    [normalizedEmail]
  );
  const user = result.rows[0];
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    throw new AppError('Invalid credentials', 401);
  }

  const tokens = signTokens(user.id);
  return { user: { id: user.id, email: user.email }, ...tokens };
}

export async function getProfile(userId) {
  const result = await pool.query(
    `SELECT id, email, provider, created_at, display_name, company, avatar_url
     FROM users WHERE id = $1`,
    [userId]
  );
  if (!result.rows[0]) {
    throw new AppError('User not found', 404);
  }
  return result.rows[0];
}

export async function updateProfile(userId, { displayName, company, avatarUrl }) {
  const result = await pool.query(
    `UPDATE users
     SET display_name = $2, company = $3, avatar_url = $4
     WHERE id = $1
     RETURNING id, email, provider, created_at, display_name, company, avatar_url`,
    [userId, displayName ?? null, company ?? null, avatarUrl ?? null]
  );
  if (!result.rows[0]) {
    throw new AppError('User not found', 404);
  }
  return result.rows[0];
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  if (!currentPassword || !newPassword) {
    throw new AppError('Current and new password are required', 400);
  }
  validatePassword(newPassword, 'New password');
  const result = await pool.query(
    'SELECT id, password_hash FROM users WHERE id = $1',
    [userId]
  );
  const user = result.rows[0];
  if (!user) {
    throw new AppError('User not found', 404);
  }
  const match = await bcrypt.compare(currentPassword, user.password_hash);
  if (!match) {
    throw new AppError('Current password is incorrect', 401);
  }
  const passwordHash = await bcrypt.hash(newPassword, config.bcryptSaltRounds);
  await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
  return { ok: true };
}

export async function deleteAccount(userId) {
  const result = await pool.query('DELETE FROM users WHERE id = $1', [userId]);
  if (result.rowCount === 0) {
    throw new AppError('User not found', 404);
  }
  return { ok: true };
}

export default { register, login, getProfile, updateProfile, changePassword, deleteAccount };
