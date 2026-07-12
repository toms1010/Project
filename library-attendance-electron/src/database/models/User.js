const { getPool } = require('../connection');

class User {
  static async findByUsername(username) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  }

  static async updateLastLogin(userId) {
    const pool = await getPool();
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [userId]);
  }
}

module.exports = User;