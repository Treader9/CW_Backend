const {db} = require('../db.js');

async function createUser(email, password_hash, full_name, role = 'USER') {
    const[result] = await db.execute(
        'INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)',
        [email, password_hash, full_name, role]
    );
    return result.insertId;
}
async function getUserByEmail(email) {
    const [rows] = await db.execute(
        'SELECT * FROM users WHERE email = ?', [email]
    );
    return rows[0] || null;
}
async function getUserById(id) {
    const [rows] = await db.execute(
        'SELECT id, email, full_name, role, created_at FROM users WHERE id = ?',
        [id]
    );
    return rows[0] || null;
}

// Search by name or email, optional role filter. Never returns password hashes.
async function searchUsers(q, role) {
    let sql = 'SELECT id, email, full_name, role, created_at FROM users';
    const where = [];
    const params = [];

    if (q) {
        where.push('(full_name LIKE ? OR email LIKE ?)');
        params.push(`%${q}%`, `%${q}%`);
    }
    if (role) {
        where.push('role = ?');
        params.push(role);
    }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY full_name LIMIT 100';

    const [rows] = await db.execute(sql, params);
    return rows;
}

async function updateUserRole(id, role) {
    const [result] = await db.execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    return result.affectedRows;
}

async function updateUserDetails(id, email, fullName) {
    const [result] = await db.execute(
        'UPDATE users SET email = ?, full_name = ? WHERE id = ?',
        [email, fullName, id]
    );
    return result.affectedRows;
}

module.exports = { createUser, getUserByEmail, getUserById, 
    searchUsers, updateUserRole, updateUserDetails
 };