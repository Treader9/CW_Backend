const {db} = require('../db.js');

async function createUser(email, password_hash, full_name) {
    const[result] = await db.execute(
        'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)',
        [email, password_hash, full_name]
    );
    return result.insertId;
}

module.exports = { createUser };