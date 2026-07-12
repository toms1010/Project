const Student = require('../database/models/Student');

async function getAllStudents() {
  return await Student.getAll();
}

async function addStudent(data) {
  const existing = await Student.findByBarcode(data.student_id);
  if (existing) throw new Error('Student ID already exists');
  return await Student.create(data);
}

async function updateStudent(id, data) {
  const student = await Student.findById(id);
  if (!student) throw new Error('Student not found');
  return await Student.update(id, data);
}

async function deleteStudent(id) {
  const student = await Student.findById(id);
  if (!student) throw new Error('Student not found');
  return await Student.delete(id);
}

async function findStudentByBarcode(barcode) {
  return await Student.findByBarcode(barcode);
}

module.exports = {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  findStudentByBarcode
};