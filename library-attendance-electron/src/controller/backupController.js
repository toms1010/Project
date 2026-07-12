const backupService = require('../services/backupService');

async function createBackup() {
  return await backupService.backupDatabase();
}

async function restoreBackup(filePath) {
  return await backupService.restoreDatabase(filePath);
}

module.exports = { createBackup, restoreBackup };