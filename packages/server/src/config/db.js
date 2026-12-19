import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => {
  console.log('pg pool: new client connected');
});

pool.on('error', (err) => {
  console.error('Unexpected pg pool error:', err.message);
});

export default pool;
