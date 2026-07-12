const { getPool } = require('../connection');

class AuditLog {
  static async log(userId, action, details = '') {
    const pool = await getPool();
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)`,
      [userId, action, details]
    );
  }
}

module.exports = AuditLog;