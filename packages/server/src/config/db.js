import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function healthCheck() {
  try {
    const client = await pool.connect();
    try {
      await client.query('SELECT 1');
      return { status: 'ok', database: 'connected' };
    } finally {
      client.release();
    }
  } catch (_err) {
    return { status: 'ok', database: 'disconnected' };
  }
}

export default { pool, healthCheck };
