const { getPool } = require('../connection');

class Attendance {
  static async record(studentId, action) {
    const pool = await getPool();
    const [result] = await pool.query(
      `INSERT INTO attendance (student_id, action) VALUES (?, ?)`,
      [studentId, action]
    );
    return result;
  }

  static async getLog(date) {
    const pool = await getPool();
    let query = `
      SELECT a.*, s.full_name, s.course
      FROM attendance a
      JOIN students s ON a.student_id = s.student_id
    `;
    const params = [];
    if (date) {
      query += ` WHERE DATE(a.scan_time) = ?`;
      params.push(date);
    }
    query += ` ORDER BY a.scan_time DESC`;
    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async getSummary(startDate, endDate) {
    const pool = await getPool();
    const [rows] = await pool.query(
      `SELECT
         DATE(scan_time) as date,
         COUNT(*) as total,
         SUM(CASE WHEN action = 'check-in' THEN 1 ELSE 0 END) as checkIns,
         SUM(CASE WHEN action = 'check-out' THEN 1 ELSE 0 END) as checkOuts
       FROM attendance
       WHERE DATE(scan_time) BETWEEN ? AND ?
       GROUP BY DATE(scan_time)
       ORDER BY DATE(scan_time)`,
      [startDate, endDate]
    );
    return rows;
  }

  static async getDailyStats(date) {
    const pool = await getPool();
    const [rows] = await pool.query(
      `SELECT
         COUNT(DISTINCT student_id) as unique_students,
         COUNT(*) as total_actions,
         SUM(CASE WHEN action = 'check-in' THEN 1 ELSE 0 END) as checkIns,
         SUM(CASE WHEN action = 'check-out' THEN 1 ELSE 0 END) as checkOuts
       FROM attendance
       WHERE DATE(scan_time) = ?`,
      [date]
    );
    return rows[0] || { unique_students: 0, total_actions: 0, checkIns: 0, checkOuts: 0 };
  }
}

module.exports = Attendance;