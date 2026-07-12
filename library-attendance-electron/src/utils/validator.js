function validateStudent(data) {
  if (!data.student_id || !data.full_name) {
    throw new Error('Student ID and Full Name are required');
  }
  return true;
}

module.exports = { validateStudent };