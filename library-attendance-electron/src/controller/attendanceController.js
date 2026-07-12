const Attendance = require('../database/models/Attendance');
const Student = require('../database/models/Student');
const AuditLog = require('../database/models/AuditLog');

async function recordAttendance(studentId, action, userId) {
  const student = await Student.findByBarcode(studentId);
  if (!student) throw new Error('Student not found');

  const result = await Attendance.record(studentId, action);
  if (userId) {
    await AuditLog.log(userId, 'attendance', `${action} for ${studentId}`);
  }
  return { student, result };
}

async function getAttendanceLog(date) {
  return await Attendance.getLog(date);
}

async function getAttendanceSummary(startDate, endDate) {
  return await Attendance.getSummary(startDate, endDate);
}

module.exports = {
  recordAttendance,
  getAttendanceLog,
  getAttendanceSummary
};