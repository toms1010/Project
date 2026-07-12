const bcrypt = require('bcrypt');
const User = require('../database/models/User');
const AuditLog = require('../database/models/AuditLog');

let currentUser = null;

async function login(username, password) {
  const user = await User.findByUsername(username);
  if (!user) return { success: false, message: 'Invalid credentials' };

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return { success: false, message: 'Invalid credentials' };

  currentUser = user;
  await User.updateLastLogin(user.id);
  await AuditLog.log(user.id, 'login', 'User logged in');
  return { success: true, user: { id: user.id, username: user.username, role: user.role } };
}

async function logout() {
  if (currentUser) {
    await AuditLog.log(currentUser.id, 'logout', 'User logged out');
  }
  currentUser = null;
  return { success: true };
}

function getCurrentUser() {
  return currentUser;
}

module.exports = { login, logout, getCurrentUser };