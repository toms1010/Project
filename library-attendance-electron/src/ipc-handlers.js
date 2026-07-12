const { ipcMain } = require('electron');
const authController = require('./controllers/authController');
const studentController = require('./controllers/studentController');
const attendanceController = require('./controllers/attendanceController');
const reportController = require('./controllers/reportController');
const backupController = require('./controllers/backupController');
const dashboardController = require('./controllers/dashboardController');
const logger = require('./utils/logger');

function registerHandlers() {
  // Auth
  ipcMain.handle('auth:login', async (event, username, password) => authController.login(username, password));
  ipcMain.handle('auth:logout', async () => authController.logout());
  ipcMain.handle('auth:getCurrentUser', async () => authController.getCurrentUser());

  // Students
  ipcMain.handle('student:getAll', async () => studentController.getAllStudents());
  ipcMain.handle('student:add', async (event, data) => studentController.addStudent(data));
  ipcMain.handle('student:update', async (event, id, data) => studentController.updateStudent(id, data));
  ipcMain.handle('student:delete', async (event, id) => studentController.deleteStudent(id));
  ipcMain.handle('student:findByBarcode', async (event, barcode) => studentController.findStudentByBarcode(barcode));

  // Attendance
  ipcMain.handle('attendance:record', async (event, studentId, action) => {
    const user = authController.getCurrentUser();
    return attendanceController.recordAttendance(studentId, action, user ? user.id : null);
  });
  ipcMain.handle('attendance:getLog', async (event, date) => attendanceController.getAttendanceLog(date));
  ipcMain.handle('attendance:getSummary', async (event, range) => attendanceController.getAttendanceSummary(range.start, range.end));

  // Reports
  ipcMain.handle('report:exportExcel', async (event, data) => reportController.exportExcel(data));
  ipcMain.handle('report:exportPDF', async (event, data) => reportController.exportPDF(data));

  // Backup
  ipcMain.handle('backup:create', async () => backupController.createBackup());
  ipcMain.handle('backup:restore', async (event, filePath) => backupController.restoreBackup(filePath));

  // Dashboard
  ipcMain.handle('dashboard:getStats', async () => dashboardController.getStats());
  ipcMain.handle('dashboard:getDailyAttendance', async () => dashboardController.getDailyAttendance());

  // Logger
  ipcMain.handle('log:info', (event, message) => logger.info(message));
}

module.exports = { registerHandlers };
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

  // Authors & Categories (for dropdowns)
  getAuthors: () => ipcRenderer.invoke('author:getAll'),
  getCategories: () => ipcRenderer.invoke('category:getAll'),

  // Dashboard
  getDashboardStats: () => ipcRenderer.invoke('dashboard:getStats'),
  getMonthlyTrend: () => ipcRenderer.invoke('dashboard:getMonthlyTrend'),
  getPopularBooks: () => ipcRenderer.invoke('dashboard:getPopularBooks'),
  getBooksByCategory: () => ipcRenderer.invoke('dashboard:getBooksByCategory'),

  // Backup
  backupDatabase: () => ipcRenderer.invoke('backup:create'),
  restoreDatabase: (filePath) => ipcRenderer.invoke('backup:restore', filePath),
});