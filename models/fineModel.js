const {db} = require('../db.js');

//get total money of all current running fines
async function getUnpaidTotal(userid) {
    const [rows] = await db.execute(
        "SELECT SUM(amount) AS total FROM fines WHERE user_id =? AND status = 'UNPAID'",
        [userid]
    );
    return Number(rows[0].total);
}

//create a fine
async function createFine(userid, loanId, amount) {
    const [result] = await db.execute(
        'INSERT INTO fines (user_id, loan_id, amount) VALUES (?, ?, ?)',
        [userid, loanId, amount]
    );
    return result.insertId;
}

//get fines for a user
async function getFinesByUser(userId) {
    const [rows] = await db.execute(
        `SELECT f.id, f.amount, f.status, f.created_at, f.paid_at, b.title
        FROM fines f
        JOIN loans l ON l.id = f.loan_id
        JOIN books b ON b.id = l.book_id
        WHERE f.user_id=?
        ORDER BY f.created_at DESC`,
        [userId]
    );
    return rows;
}

//lists all current fines
async function listFines(status) {
    let sql = `SELECT f.id, f.amount, f.status, f.created_at, f.paid_at,
                      u.id AS user_id, u.full_name, u.email,
                      b.title
               FROM fines f
               JOIN users u ON u.id = f.user_id
               JOIN loans l ON l.id = f.loan_id
               JOIN books b ON b.id = l.book_id`;
    const params = [];
    if (status) {
        sql += ' WHERE f.status = ?';
        params.push(status);
    }
    sql += ' ORDER BY f.created_at DESC';
    const [rows] = await db.execute(sql, params);
    return rows;
}

//mark an outstanding fine as paid
async function markFinePaid(id, librarianId) {
    const [result] = await db.execute(
        "UPDATE fines SET status = 'PAID', paid_at = NOW(), received_by = ? WHERE id = ? AND status = 'UNPAID'",
        [librarianId, id]
    );
    return result.affectedRows;
}

module.exports={getUnpaidTotal, createFine, getFinesByUser, listFines, markFinePaid}