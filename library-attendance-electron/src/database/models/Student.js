const { getPool } = require('../connection');

class Student {
  static async getAll() {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM students ORDER BY full_name');
    return rows;
  }

  static async findById(id) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async findByBarcode(barcode) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM students WHERE student_id = ?', [barcode]);
    return rows[0] || null;
  }

  static async create(data) {
    const pool = await getPool();
    const { student_id, full_name, course, year, status } = data;
    const [result] = await pool.query(
      `INSERT INTO students (student_id, full_name, course, year, status)
       VALUES (?, ?, ?, ?, ?)`,
      [student_id, full_name, course, year, status || 'active']
    );
    return result;
  }

  static async update(id, data) {
    const pool = await getPool();
    const { student_id, full_name, course, year, status } = data;
    const [result] = await pool.query(
      `UPDATE students SET student_id = ?, full_name = ?, course = ?, year = ?, status = ?
       WHERE id = ?`,
      [student_id, full_name, course, year, status, id]
    );
    return result;
  }

  static async delete(id) {
    const pool = await getPool();
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
    return result;
  }
}

module.exports = Student;