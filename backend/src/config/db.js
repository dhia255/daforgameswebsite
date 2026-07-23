const { Pool } = require('pg');
require('dotenv').config();

// Single shared connection pool used across the whole app.
// pg handles pooling/reuse internally - never open ad-hoc clients elsewhere.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  // Idle client errors should never crash the process
  console.error('Unexpected PostgreSQL error on idle client', err);
});

/**
 * Always prefer parameterized queries ($1, $2, ...) through this helper.
 * Never interpolate user input directly into SQL strings - this is the
 * project's primary defense against SQL injection.
 */
async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  if (process.env.NODE_ENV === 'development') {
    const duration = Date.now() - start;
    console.log('executed query', { text, duration, rows: res.rowCount });
  }
  return res;
}

/** Run a set of queries inside a transaction, rolling back on any error. */
async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
