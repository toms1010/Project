const { exec } = require('child_process');
const path = require('path');
const { app } = require('electron');
const config = require('../../config/default.json');

function backupDatabase() {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now();
    const backupFile = path.join(app.getPath('desktop'), `library_backup_${timestamp}.sql`);
    const cmd = `mysqldump -h ${config.database.host} -P ${config.database.port} -u ${config.database.user} ${config.database.password ? `-p${config.database.password}` : ''} ${config.database.database} > "${backupFile}"`;
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`Backup failed: ${stderr}`));
      } else {
        resolve(backupFile);
      }
    });
  });
}

function restoreDatabase(filePath) {
  return new Promise((resolve, reject) => {
    const cmd = `mysql -h ${config.database.host} -P ${config.database.port} -u ${config.database.user} ${config.database.password ? `-p${config.database.password}` : ''} ${config.database.database} < "${filePath}"`;
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`Restore failed: ${stderr}`));
      } else {
        resolve({ success: true });
      }
    });
  });
}

module.exports = { backupDatabase, restoreDatabase };