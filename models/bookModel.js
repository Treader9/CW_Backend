const {db} = require('../db.js');

//create a book
async function createBook({isbn, title, author, genre, description, published_year, copies}) {
    const [result] = await db.execute(
        `INSERT INTO books (isbn, title, author, genre, description, published_year, total_copies, available_copies)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [isbn, title, author, genre, description, published_year, copies, copies]
    );
    return result.insertId;
}

//list all books
async function listBooks({ q, genre, available, limit, offset }) {
    const where = [];
    const params = [];

    if (q) {
        where.push('(title LIKE ? OR author LIKE ?)');
        params.push(`%${q}%`, `%${q}%`);
    }
    if (genre) {
        where.push('genre = ?');
        params.push(genre);
    }
    if (available) {
        where.push('available_copies > 0');
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    // 1) Count all matching books (only the filter values are in params)
    const [countRows] = await db.query(
        `SELECT COUNT(*) AS total FROM books ${whereSql}`,
        params
    );
    const total = countRows[0].total;

    // 2) Now add the page values for the second query
    params.push(limit);
    params.push(offset);

    const [rows] = await db.query(
        `SELECT id, title, author, genre, isbn, published_year, total_copies, available_copies
         FROM books ${whereSql}
         ORDER BY title
         LIMIT ? OFFSET ?`,
        params
    );

    return { rows, total };
}

//get book by id
async function getBookById(id) {
    const [rows] = await db.execute('SELECT * FROM books WHERE id =?', [id]);
    return rows[0] || null;
}

module.exports = {
    createBook,
    listBooks,
    getBookById
};