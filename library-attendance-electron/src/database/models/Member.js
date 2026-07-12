const { getPool } = require('../connection');

class Member {
  static async getAll() {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM members ORDER BY last_name, first_name');
    return rows;
  }

  static async getById(id) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM members WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async getByMemberId(memberId) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM members WHERE member_id = ?', [memberId]);
    return rows[0] || null;
  }

  static async create(data) {
    const pool = await getPool();
    const { member_id, first_name, last_name, email, phone, address, membership_date, expiry_date, status, birth_date } = data;
    const [result] = await pool.query(
      `INSERT INTO members (member_id, first_name, last_name, email, phone, address, membership_date, expiry_date, status, birth_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [member_id, first_name, last_name, email, phone, address, membership_date, expiry_date, status || 'active', birth_date]
    );
    return result;
  }

  static async update(id, data) {
    const pool = await getPool();
    const { member_id, first_name, last_name, email, phone, address, membership_date, expiry_date, status, birth_date } = data;
    const [result] = await pool.query(
      `UPDATE members SET member_id=?, first_name=?, last_name=?, email=?, phone=?, address=?, membership_date=?, expiry_date=?, status=?, birth_date=?
       WHERE id=?`,
      [member_id, first_name, last_name, email, phone, address, membership_date, expiry_date, status, birth_date, id]
    );
    return result;
  }

  static async delete(id) {
    const pool = await getPool();
    const [result] = await pool.query('DELETE FROM members WHERE id = ?', [id]);
    return result;
  }
}

module.exports = Member;