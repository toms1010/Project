const Member = require('../database/models/Member');

async function getAllMembers() {
  return await Member.getAll();
}

async function getMember(id) {
  return await Member.getById(id);
}

async function addMember(data) {
  // check duplicate member_id
  const existing = await Member.getByMemberId(data.member_id);
  if (existing) throw new Error('Member ID already exists');
  if (!data.member_id || !data.first_name || !data.last_name) {
    throw new Error('Member ID, first name, and last name are required');
  }
  return await Member.create(data);
}

async function updateMember(id, data) {
  const existing = await Member.getById(id);
  if (!existing) throw new Error('Member not found');
  return await Member.update(id, data);
}

async function deleteMember(id) {
  const existing = await Member.getById(id);
  if (!existing) throw new Error('Member not found');
  // check if member has active borrows
  // (optional)
  return await Member.delete(id);
}

module.exports = { getAllMembers, getMember, addMember, updateMember, deleteMember };