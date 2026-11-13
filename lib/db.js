const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool for MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'railway_reservation',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

/**
 * Execute a parameterized query with safe prepared statements
 * @param {string} sql 
 * @param {any[]} params 
 */
async function query(sql, params = []) {
  const [results] = await pool.execute(sql, params);
  return results;
}

/**
 * Get a connection from pool for transactions
 */
async function getConnection() {
  return await pool.getConnection();
}

/**
 * Helper to test database connection
 */
async function testDbConnection() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT 1 + 1 AS test');
    connection.release();
    return { success: true, result: rows[0].test };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = {
  pool,
  query,
  getConnection,
  testDbConnection,
};
