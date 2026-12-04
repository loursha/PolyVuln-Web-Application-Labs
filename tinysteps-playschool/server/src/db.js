const mysql = require('mysql2/promise');
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'tinysteps',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tinysteps',
  waitForConnections: true, connectionLimit: 10, charset: 'utf8mb4', dateStrings: true,
});
async function waitForDb(retries = 40) {
  for (let i = 0; i < retries; i++) {
    try { await pool.query('SELECT 1'); return; }
    catch { console.log(`[db] waiting (${i+1}/${retries})`); await new Promise(r => setTimeout(r, 2000)); }
  }
  throw new Error('Database not reachable');
}
module.exports = { pool, waitForDb };
