const {db} = require('../db.js');

async function createUser(email, password_hash, full_name) {
    const[result] = await db.execute(
        'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)',
        [email, password_hash, full_name]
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

module.exports = { createUser, getUserByEmail, getUserById };