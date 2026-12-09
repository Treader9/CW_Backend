const {db} = require('../db.js');

async function getUnpaidTotal(userid) {
    const [[row]] = await db.execute(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM fines WHERE user_id =? AND status = 'UNPAID'",
        [userid]
    );
    return Number(row.total);
}

async function createFine(userid, loanId, amount) {
    const [result] = await db.execute(
        'INSERT INTO fines (user_id, loan_id, amount) VALUES (?, ?, ?)',
        [userid, loanId, amount]
    );
    return result.insertId;
}

async function getFinesByUser(userId) {
    const [rows] = await db.execute(
        `SELECT f.id, f.amount, f.status, f.created_at, b.title
        FROM fines f
        JOIN loans l ON l.id = f.loan_id
        JOIN books b ON b.id = l.book_id
        WHERE f.user_id=?
        ORDER BY f.created_at DESC`,
        [userId]
    );
    return rows;
}

module.exports={getUnpaidTotal, createFine, getFinesByUser}