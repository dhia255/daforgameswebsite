const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function run() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  console.log('Running schema migration...');
  try {
    await pool.query(sql);
    console.log('✔ Migration complete.');
  } catch (err) {
    console.error('✖ Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
