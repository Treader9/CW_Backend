const {db} = require('../db.js');

// request loan model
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
            'UPDATE books SET available_copies = available_copies +1 WHERE id= ? AND available_copies < total_copies',
            [bookId]
        );
        throw error;
    }
}

//loans per user
async function countOpenLoans(userId) {
    const [rows] = await db.execute(
        "SELECT COUNT(*) AS n FROM loans WHERE user_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId]
    );
    return rows[0].n;
}

//cehcks if book is requested or active (in loan)
async function hasOpenLoanForBook(userId, bookId){
    const [rows] = await db.execute (
        "SELECT id FROM loans WHERE user_id = ? AND book_id = ? AND status IN ('REQUESTED', 'ACTIVE')",
        [userId, bookId]
    );
    return rows.length >0;
}

//check user's loans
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

//lists all current loans
async function listLoans(status) {
    let sql = `SELECT l.id, l.status, l.requested_at, l.picked_up_at, l.due_at, l.returned_at,
            u.id AS user_id, u.full_name, u.email,
            b.id AS book_id, b.title,
            (l.status = 'ACTIVE' AND l.due_at < NOW()) AS is_overdue
        FROM loans l
        JOIN users u ON u.id = l.user_id
        JOIN books b on b.id = l.book_id`;
    const params=[];
    if(status){
        sql +=' WHERE l.status=?';
        params.push(status);
    }
    sql += ' ORDER BY l.requested_at DESC';
    const [rows]=await db.execute(sql, params);
    return rows;
}

//get specific loan
async function getLoanById(id) {
    const [rows] = await db.execute(
        `SELECT *, GREATEST(DATEDIFF(NOW(), due_at), 0) AS days_late
        FROM loans WHERE id =?`,
        [id]
    );
    return rows[0] || null;
}


//mark a book as pciked up
async function markPickedUp(id, loanDays){
    const [result] = await db.execute(
        `UPDATE loans SET status = 'ACTIVE', picked_up_at = NOW(),
            due_at = DATE_ADD(NOW(), INTERVAL ? DAY)
        WHERE id = ? AND status = 'REQUESTED'`,
        [loanDays, id]
    );
    return result.affectedRows;
}

//mark a loan as returned
async function markReturned(id) {
    const [result] = await db.execute(
        `UPDATE loans SET status = 'RETURNED', returned_at = NOW()
        WHERE id =? AND status = 'ACTIVE'`,
        [id]
    );
    return result.affectedRows;
}

//for when book is returned make sure copy is returned to total and is available
async function releaseCopy(bookId) {
    await db.execute(
        'UPDATE books SET available_copies = available_copies +1 WHERE id = ? AND available_copies < total_copies',
        [bookId]
    );
}

module.exports = {requestLoan, countOpenLoans, hasOpenLoanForBook, getLoansByUser,
    listLoans, getLoanById, markPickedUp, markReturned, releaseCopy
}