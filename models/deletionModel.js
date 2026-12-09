const { db } = require('../db.js');

async function createDeletionRequest(userId, email, reason) {
    const [result] = await db.execute(
        'INSERT INTO deletion_requests (user_id, email, reason) VALUES (?, ?, ?)',
        [userId, email, reason]
    );
    return result.insertId;
}

async function getPendingRequestForUser(userId) {
    const [rows] = await db.execute(
        "SELECT * FROM deletion_requests WHERE user_id = ? AND status = 'PENDING'",
        [userId]
    );
    return rows[0] || null;
}

async function getDeletionRequestById(id) {
    const [rows] = await db.execute('SELECT * FROM deletion_requests WHERE id = ?', [id]);
    return rows[0] || null;
}

async function listDeletionRequests(status) {
    const [rows] = await db.execute(
        'SELECT id, user_id, email, reason, status, created_at, reviewed_at FROM deletion_requests WHERE status = ? ORDER BY created_at',
        [status]
    );
    return rows;
}

async function closeDeletionRequest(id, status, adminId) {
    await db.execute(
        'UPDATE deletion_requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
        [status, adminId, id]
    );
}

async function getDeletionBlockers(userId) {
    const [[loans]] = await db.execute(
        "SELECT COUNT(*) AS n FROM loans WHERE user_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId]
    );
    const [[fines]] = await db.execute(
        "SELECT COUNT(*) AS n FROM fines WHERE user_id = ? AND status = 'UNPAID'",
        [userId]
    );
    const [[clubs]] = await db.execute(
        'SELECT COUNT(*) AS n FROM clubs WHERE owner_id = ?',
        [userId]
    );
    return { openLoans: loans.n, unpaidFines: fines.n, ownedClubs: clubs.n };
}

async function hasLoanHistory(userId) {
    const [[row]] = await db.execute('SELECT COUNT(*) AS n FROM loans WHERE user_id = ?', [userId]);
    return row.n > 0;
}

async function deleteUser(userId) {
    await db.execute('DELETE FROM users WHERE id = ?', [userId]);
}

async function anonymiseUser(userId, scrambledHash) {
    await db.execute(
        `UPDATE users SET email = ?, full_name = 'Deleted user', password_hash = ?,
                          phone_encrypted = NULL, address_encrypted = NULL
         WHERE id = ?`,
        [`deleted-${userId}@deleted.local`, scrambledHash, userId]
    );
}

module.exports = {
    createDeletionRequest, getPendingRequestForUser, getDeletionRequestById, listDeletionRequests,
    closeDeletionRequest, getDeletionBlockers, hasLoanHistory, deleteUser, anonymiseUser
};