const Book = require('../database/models/Book');

async function getAllBooks() {
  return await Book.getAll();
}

async function getBook(id) {
  return await Book.getById(id);
}

async function addBook(data) {
  // validate
  if (!data.title || !data.author_id || !data.category_id) {
    throw new Error('Title, author, and category are required');
  }
  return await Book.create(data);
}

async function updateBook(id, data) {
  const existing = await Book.getById(id);
  if (!existing) throw new Error('Book not found');
  return await Book.update(id, data);
}

async function deleteBook(id) {
  const existing = await Book.getById(id);
  if (!existing) throw new Error('Book not found');
  // check if any active borrowings exist for this book
  // (optional) – we'll skip for simplicity
  return await Book.delete(id);
}

module.exports = { getAllBooks, getBook, addBook, updateBook, deleteBook };