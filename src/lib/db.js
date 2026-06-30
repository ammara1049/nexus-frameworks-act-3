import pg from 'pg';

const { Pool } = pg;

const globalForPg = globalThis;

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPg.pgPool = pool;
}

export async function query(text, params) {
  const start = Date.now();

  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;

    console.log('Consulta ejecutada', {
      text,
      duration,
      rows: result.rowCount,
    });

    return result;
  } catch (error) {
    console.error('Error ejecutando consulta', {
      text,
      error: error.message,
    });

    throw error;
  }
}