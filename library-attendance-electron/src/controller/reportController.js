const excelService = require('../services/excelService');
const pdfService = require('../services/pdfService');

async function exportExcel(data) {
  return await excelService.exportToExcel(data);
}

async function exportPDF(data) {
  return await pdfService.exportToPDF(data);
}

module.exports = { exportExcel, exportPDF };