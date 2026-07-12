const { getPool } = require('../connection');

class Author {
  static async getAll() {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM authors ORDER BY name');
    return rows;
  }
}
module.exports = Author;