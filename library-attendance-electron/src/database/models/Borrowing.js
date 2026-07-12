const { getPool } = require('../connection');

class Borrowing {
  static async borrow(memberId, bookId, dueDate) {
    const pool = await getPool();
    const [result] = await pool.query(
      `INSERT INTO borrowing (member_id, book_id, borrow_date, due_date, status)
       VALUES (?, ?, CURDATE(), ?, 'borrowed')`,
      [memberId, bookId, dueDate]
    );
    // Decrease available copies
    await pool.query('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [bookId]);
    return result;
  }

  static async returnBook(borrowId) {
    const pool = await getPool();
    // Get the book_id first
    const [rows] = await pool.query('SELECT book_id FROM borrowing WHERE id = ?', [borrowId]);
    if (rows.length === 0) throw new Error('Transaction not found');
    const bookId = rows[0].book_id;
    // Update transaction
    await pool.query(
      `UPDATE borrowing SET return_date = CURDATE(), status = 'returned' WHERE id = ?`,
      [borrowId]
    );
    // Increase available copies
    await pool.query('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [bookId]);
    return { success: true };
  }

  static async getTransactions(filters = {}) {
    const pool = await getPool();
    let sql = `
      SELECT b.*, 
             CONCAT(m.first_name, ' ', m.last_name) AS member_name, 
             bk.title AS book_title,
             a.name AS author_name
      FROM borrowing b
      JOIN members m ON b.member_id = m.id
      JOIN books bk ON b.book_id = bk.id
      JOIN authors a ON bk.author_id = a.id
      WHERE 1=1
    `;
    const params = [];
    if (filters.status) {
      sql += ' AND b.status = ?';
      params.push(filters.status);
    }
    if (filters.member_id) {
      sql += ' AND b.member_id = ?';
      params.push(filters.member_id);
    }
    if (filters.from_date) {
      sql += ' AND b.borrow_date >= ?';
      params.push(filters.from_date);
    }
    if (filters.to_date) {
      sql += ' AND b.borrow_date <= ?';
      params.push(filters.to_date);
    }
    sql += ' ORDER BY b.borrow_date DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  }

  static async getOverdue() {
    const pool = await getPool();
    const [rows] = await pool.query(`
      SELECT b.*, 
             CONCAT(m.first_name, ' ', m.last_name) AS member_name, 
             bk.title AS book_title,
             DATEDIFF(CURDATE(), b.due_date) AS days_overdue
      FROM borrowing b
      JOIN members m ON b.member_id = m.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'borrowed' AND b.due_date < CURDATE()
      ORDER BY b.due_date ASC
    `);
    return rows;
  }
}

module.exports = Borrowing;