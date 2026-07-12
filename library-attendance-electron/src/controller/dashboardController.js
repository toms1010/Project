const Book = require('../database/models/Book');
const Member = require('../database/models/Member');
const Borrowing = require('../database/models/Borrowing');
const { getPool } = require('../database/connection');

async function getStats() {
  const pool = await getPool();
  const [totalBooks] = await pool.query('SELECT COUNT(*) AS count FROM books');
  const [totalMembers] = await pool.query('SELECT COUNT(*) AS count FROM members');
  const [activeBorrows] = await pool.query("SELECT COUNT(*) AS count FROM borrowing WHERE status IN ('borrowed','overdue')");
  const [overdue] = await pool.query("SELECT COUNT(*) AS count FROM borrowing WHERE status = 'borrowed' AND due_date < CURDATE()");
  const [totalFines] = await pool.query('SELECT SUM(fine) AS total FROM borrowing');
  return {
    totalBooks: totalBooks[0].count,
    totalMembers: totalMembers[0].count,
    activeBorrows: activeBorrows[0].count,
    overdue: overdue[0].count,
    totalFines: totalFines[0].total || 0
  };
}

async function getMonthlyTrend() {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT DATE_FORMAT(borrow_date, '%Y-%m') AS month,
           COUNT(*) AS total,
           SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS returned,
           SUM(CASE WHEN status = 'borrowed' THEN 1 ELSE 0 END) AS borrowed,
           SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) AS overdue
    FROM borrowing
    WHERE borrow_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
    GROUP BY month
    ORDER BY month DESC
  `);
  return rows;
}

async function getPopularBooks(limit = 10) {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT bk.id, bk.title, a.name AS author, COUNT(b.id) AS borrow_count
    FROM books bk
    JOIN authors a ON bk.author_id = a.id
    LEFT JOIN borrowing b ON bk.id = b.book_id
    GROUP BY bk.id
    ORDER BY borrow_count DESC
    LIMIT ?
  `, [limit]);
  return rows;
}

async function getBooksByCategory() {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT c.name AS category, COUNT(bk.id) AS total_books
    FROM categories c
    LEFT JOIN books bk ON c.id = bk.category_id
    GROUP BY c.id
    ORDER BY total_books DESC
  `);
  return rows;
}

module.exports = { getStats, getMonthlyTrend, getPopularBooks, getBooksByCategory };