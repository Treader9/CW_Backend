const {db} = require('../db.js');
async function createBook({isbn, title, author, genre, description, published_year, copies}) {
    const [result] = await db.execute(
        `INSERT INTO books (isbn, title, author, genre, description, published_year, total_copies, available_copies)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [isbn, title, author, genre, description, published_year, copies, copies]
    );
    return result.insertId;
}

async function listBooks({q, genre, available, limit, offset}) {
    const where =[];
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

    const [rows] = await db.query(
        `SELECT id, title, author, genre, isbn, published_year, total_copies, available_copies
         FROM books ${whereSql}
         ORDER BY title
         LIMIT ? OFFSET ?`,
        [...params, limit, offset] // remove spreading 
    );

    const [[{total}]] = await db.query(
        `SELECT COUNT(*) as total FROM books ${whereSql}`,
        params
    );

    return { rows, total };
}

async function getBookById(id) {
    const [rows] = await db.execute('SELECT * FROM books WHERE id =?', [id]);
    return rows[0] || null;
}

module.exports = {
    createBook,
    listBooks,
    getBookById
};