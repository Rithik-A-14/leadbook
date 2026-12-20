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

export default { register, login };
