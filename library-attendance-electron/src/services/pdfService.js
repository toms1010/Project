const jsPDF = require('jspdf');
const { app } = require('electron');
const path = require('path');

async function exportToPDF(data) {
  const doc = new jsPDF();
  doc.text('Attendance Report', 10, 10);
  let y = 20;
  data.forEach(row => {
    const line = `${row.date || row.scan_time || ''} ${row.full_name || ''} ${row.action || ''}`;
    doc.text(line, 10, y);
    y += 10;
    if (y > 280) {
      doc.addPage();
      y = 10;
    }
  });
  const filePath = path.join(app.getPath('desktop'), `attendance_${Date.now()}.pdf`);
  doc.save(filePath);
  return filePath;
}

module.exports = { exportToPDF };