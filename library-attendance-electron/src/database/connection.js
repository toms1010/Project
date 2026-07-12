const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const config = require('../../config/default.json');

let pool = null;

async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

async function initDatabase() {
  const pool = await getPool();
  const schema = fs.readFileSync(path.join(__dirname, 'migrations', 'init.sql'), 'utf8');
  const statements = schema.split(';').filter(stmt => stmt.trim().length > 0);
  for (const stmt of statements) {
    await pool.query(stmt);
  }

  // Check admin
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', ['admin']);
  if (rows.length === 0) {
    const hashed = bcrypt.hashSync('password', 10);
    await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      ['admin', hashed, 'admin']
    );
    console.log('Default admin created: admin / password');
  }
  return pool;
}

module.exports = { getPool, initDatabase };