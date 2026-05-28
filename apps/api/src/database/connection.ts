import { Pool } from 'pg';

let pool: Pool;

export const getPool = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
    });
  }
  return pool;
};

export const query = (text: string, params?: unknown[]) =>
  getPool().query(text, params);

export default { query, getPool };