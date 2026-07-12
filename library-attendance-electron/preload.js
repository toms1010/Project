const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Auth
  login: (username, password) => ipcRenderer.invoke('auth:login', username, password),
  logout: () => ipcRenderer.invoke('auth:logout'),
  getCurrentUser: () => ipcRenderer.invoke('auth:getCurrentUser'),

  // Books
  getBooks: () => ipcRenderer.invoke('book:getAll'),
  getBook: (id) => ipcRenderer.invoke('book:get', id),
  addBook: (data) => ipcRenderer.invoke('book:add', data),
  updateBook: (id, data) => ipcRenderer.invoke('book:update', id, data),
  deleteBook: (id) => ipcRenderer.invoke('book:delete', id),

  // Members
  getMembers: () => ipcRenderer.invoke('member:getAll'),
  getMember: (id) => ipcRenderer.invoke('member:get', id),
  addMember: (data) => ipcRenderer.invoke('member:add', data),
  updateMember: (id, data) => ipcRenderer.invoke('member:update', id, data),
  deleteMember: (id) => ipcRenderer.invoke('member:delete', id),

  // Borrowing
  borrowBook: (memberId, bookId, dueDate) => ipcRenderer.invoke('borrowing:borrow', memberId, bookId, dueDate),
  returnBook: (borrowId) => ipcRenderer.invoke('borrowing:return', borrowId),
  getTransactions: (filters) => ipcRenderer.invoke('borrowing:getTransactions', filters),
  getOverdue: () => ipcRenderer.invoke('borrowing:getOverdue'),

  // Reports & Dashboard
  getDashboardStats: () => ipcRenderer.invoke('dashboard:getStats'),
  getMonthlyTrend: () => ipcRenderer.invoke('dashboard:getMonthlyTrend'),
  getPopularBooks: () => ipcRenderer.invoke('dashboard:getPopularBooks'),
  getBooksByCategory: () => ipcRenderer.invoke('dashboard:getBooksByCategory'),

  // Backup
  backupDatabase: () => ipcRenderer.invoke('backup:create'),
  restoreDatabase: (filePath) => ipcRenderer.invoke('backup:restore', filePath),
});