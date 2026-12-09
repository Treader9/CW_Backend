const {db} = require('../db.js');

async function requestLoan(userId, bookId) {
    const [update] =await db.execute(
        'UPDATE books SET available_copies = available_copies -1 WHERE id = ? AND available_copies> 0',
        [bookId]
    );
    if (update.affectedRows === 0){
        return null;
    }

    try {
        const [insert] = await db.execute(
            'INSERT INTO loans (user_id, book_id) VALUES (?, ?)',
            [userId, bookId]
        );
        return insert.insertId;  
    } catch (error) {
        await db.execute(
            'UPDATE books SET available_copies = available_copies +1 WHERE id= ?',
            [bookId]
        );
        throw error;
    }
}

async function countOpenLoans(userId){
    const [[row]] = await db.execute(
        "SELECT COUNT(*) AS n FROM loans WHERE user_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId]
    );
    return row.n;
}

async function hasOpenLoanForBook(userId, bookId){
    const [rows] = await db.execute (
        "SELECT id FROM loans WHERE user_id = ? AND book_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId, bookId]
    );
    return rows.length >0;
}

async function getLoansByUser(userId) {
    const [rows] = await db.execute(
        `SELECT l.id, l.book_id, b.title, b.author, l.status,
            l.requested_at, l.picked_up_at, l.due_at, l.returned_at,
            (l.status = 'ACTIVE' AND l.due_at < NOW()) AS is_overdue
        FROM loans l
        JOIN books b ON b.id=l.book_id
        WHERE l.user_id=?
        ORDER BY l.requested_at DESC`,
        [userId]
    );
    return rows;
}

module.exports = {requestLoan, countOpenLoans, hasOpenLoanForBook, getLoansByUser}