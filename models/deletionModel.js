const { db } = require('../db.js');

//user create a deletion request for prfile
async function createDeletionRequest(userId, email, reason) {
    const [result] = await db.execute(
        'INSERT INTO deletion_requests (user_id, email, reason) VALUES (?, ?, ?)',
        [userId, email, reason]
    );
    return result.insertId;
}

//admin looking for pending requests by user id
async function getPendingRequestForUser(userId) {
    const [rows] = await db.execute(
        "SELECT * FROM deletion_requests WHERE user_id = ? AND status = 'PENDING'",
        [userId]
    );
    return rows[0] || null;
}

//getting a certain deletion request by its id
async function getDeletionRequestById(id) {
    const [rows] = await db.execute('SELECT * FROM deletion_requests WHERE id = ?', [id]);
    return rows[0] || null;
}

//list all deletion requests
async function listDeletionRequests(status) {
    const [rows] = await db.execute(
        'SELECT id, user_id, email, reason, status, created_at, reviewed_at FROM deletion_requests WHERE status = ? ORDER BY created_at',
        [status]
    );
    return rows;
}

//close a deletion request by answering it
async function closeDeletionRequest(id, status, adminId) {
    await db.execute(
        'UPDATE deletion_requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
        [status, adminId, id]
    );
}

//what stops a deletion request
async function getDeletionBlockers(userId) {
    const [loanRows] = await db.execute(
        "SELECT COUNT(*) AS n FROM loans WHERE user_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId]
    );
    const [fineRows] = await db.execute(
        "SELECT COUNT(*) AS n FROM fines WHERE user_id = ? AND status = 'UNPAID'",
        [userId]
    );
    const [clubRows] = await db.execute(
        'SELECT COUNT(*) AS n FROM clubs WHERE owner_id = ?',
        [userId]
    );
    return {
        openLoans: loanRows[0].n,
        unpaidFines: fineRows[0].n,
        ownedClubs: clubRows[0].n
    };
}

//has loan history
async function hasLoanHistory(userId) {
    const [rows] = await db.execute('SELECT COUNT(*) AS n FROM loans WHERE user_id = ?', [userId]);
    return rows[0].n > 0;
}

//delete a user
async function deleteUser(userId) {
    await db.execute('DELETE FROM users WHERE id = ?', [userId]);
}

module.exports = {
    createDeletionRequest, getPendingRequestForUser, getDeletionRequestById, listDeletionRequests,
    closeDeletionRequest, getDeletionBlockers, hasLoanHistory, deleteUser
};