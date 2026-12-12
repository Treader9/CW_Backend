const {db} = require('../db.js');

//User creation model for registration
async function createUser(email, password_hash, full_name, role = 'USER') {
    const[result] = await db.execute(
        'INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)',
        [email, password_hash, full_name, role]
    );
    return result.insertId;
}

//Model to find users by email(unique identifier)
async function getUserByEmail(email) {
    const [rows] = await db.execute(
        'SELECT * FROM users WHERE email = ?', [email]
    );
    return rows[0] || null;
}

//Model to find users by id
async function getUserById(id) {
    const [rows] = await db.execute(
        'SELECT id, email, full_name, role, created_at FROM users WHERE id = ?',
        [id]
    );
    return rows[0] || null;
}

// model to search by name or email, optional role filter. Never returns password hashes.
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

//Model to update user role
async function updateUserRole(id, role) {
    const [result] = await db.execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    return result.affectedRows;
}


//model to update user details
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