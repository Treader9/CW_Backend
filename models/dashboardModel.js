const { db } = require('../db.js');

// All the numbers in one query (each line is a small sub-query)
async function getDashboardCounts() {
    const [[row]] = await db.execute(
        `SELECT
            (SELECT COUNT(*) FROM loans WHERE status = 'REQUESTED')                     AS requests_waiting,
            (SELECT COUNT(*) FROM loans WHERE status = 'ACTIVE')                        AS on_loan,
            (SELECT COUNT(*) FROM loans WHERE status = 'ACTIVE' AND due_at < NOW())     AS overdue,
            (SELECT COUNT(*) FROM fines WHERE status = 'UNPAID')                        AS unpaid_fines,
            (SELECT COALESCE(SUM(amount), 0) FROM fines WHERE status = 'UNPAID')        AS unpaid_total,
            (SELECT COUNT(*) FROM books WHERE available_copies = 0)                     AS out_of_stock,
            (SELECT COUNT(*) FROM books WHERE available_copies = 1)                     AS almost_out,
            (SELECT COUNT(*) FROM books)                                                AS titles,
            (SELECT COUNT(*) FROM users WHERE role = 'USER')                            AS readers`
    );
    return row;
}

// Overdue loans, most overdue first
async function getOverdueLoans() {
    const [rows] = await db.execute(
        `SELECT l.id AS loan_id, u.full_name, u.email, b.title, l.due_at,
                DATEDIFF(NOW(), l.due_at) AS days_overdue
         FROM loans l
         JOIN users u ON u.id = l.user_id
         JOIN books b ON b.id = l.book_id
         WHERE l.status = 'ACTIVE' AND l.due_at < NOW()
         ORDER BY l.due_at`
    );
    return rows;
}

// Books with 0 or 1 copies free
async function getLowStockBooks() {
    const [rows] = await db.execute(
        `SELECT id, title, author, total_copies, available_copies
         FROM books
         WHERE available_copies <= 1
         ORDER BY available_copies, title`
    );
    return rows;
}

module.exports = { getDashboardCounts, getOverdueLoans, getLowStockBooks };