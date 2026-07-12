const { getPool } = require('../connection');

class Book {
  static async getAll() {
    const pool = await getPool();
    const [rows] = await pool.query(`
      SELECT b.*, a.name AS author_name, c.name AS category_name
      FROM books b
      LEFT JOIN authors a ON b.author_id = a.id
      LEFT JOIN categories c ON b.category_id = c.id
      ORDER BY b.title
    `);
    return rows;
  }

  static async getById(id) {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create(data) {
    const pool = await getPool();
    const { title, author_id, category_id, isbn, publication_year, publisher, total_copies, available_copies, location, description } = data;
    const [result] = await pool.query(
      `INSERT INTO books (title, author_id, category_id, isbn, publication_year, publisher, total_copies, available_copies, location, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, author_id, category_id, isbn, publication_year, publisher, total_copies, available_copies, location, description]
    );
    return result;
  }

  static async update(id, data) {
    const pool = await getPool();
    const { title, author_id, category_id, isbn, publication_year, publisher, total_copies, available_copies, location, description } = data;
    const [result] = await pool.query(
      `UPDATE books SET title=?, author_id=?, category_id=?, isbn=?, publication_year=?, publisher=?, total_copies=?, available_copies=?, location=?, description=?
       WHERE id=?`,
      [title, author_id, category_id, isbn, publication_year, publisher, total_copies, available_copies, location, description, id]
    );
    return result;
  }

  static async delete(id) {
    const pool = await getPool();
    const [result] = await pool.query('DELETE FROM books WHERE id = ?', [id]);
    return result;
  }

  static async updateAvailableCopies(bookId, delta) {
    const pool = await getPool();
    await pool.query('UPDATE books SET available_copies = available_copies + ? WHERE id = ?', [delta, bookId]);
  }
}

module.exports = Book;