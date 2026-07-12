const XLSX = require('xlsx');
const { app } = require('electron');
const path = require('path');

async function exportToExcel(data) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
  const filePath = path.join(app.getPath('desktop'), `attendance_${Date.now()}.xlsx`);
  XLSX.writeFile(wb, filePath);
  return filePath;
}

module.exports = { exportToExcel };