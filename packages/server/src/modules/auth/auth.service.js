import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { config } from '../../config/env.js';

const ACCESS_EXPIRY = config.jwtAccessExpiry || '15m';
const REFRESH_EXPIRY = config.jwtRefreshExpiry || '7d';

function signTokens(userId) {
  const accessToken = jwt.sign({ userId }, config.jwtSecret, { expiresIn: ACCESS_EXPIRY });
  const refreshToken = jwt.sign({ userId }, config.jwtRefreshSecret, { expiresIn: REFRESH_EXPIRY });
  return { accessToken, refreshToken };
}

export async function register({ email, password }) {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
  const result = await pool.query(
    'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
    [email, passwordHash]
  );

  const user = result.rows[0];
  const tokens = signTokens(user.id);
  return { user: { id: user.id, email: user.email }, ...tokens };
}

export async function login({ email, password }) {
  const result = await pool.query(
    'SELECT id, email, password_hash FROM users WHERE email = $1',
    [email]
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
  if (newPassword.length < 8) {
    throw new AppError('New password must be at least 8 characters', 400);
  }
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

export default { register, login, getProfile, updateProfile, changePassword };
