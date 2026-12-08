const {db} = require('../db.js');
async function createBook({isbn, title, author, genre, description, published_year, copies}) {
    const [result] = await db.execute(
        `INSERT INTO books (isbn, title, author, genre, description, published_year, total_copies, available_copies)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [isbn, title, author, genre, description, published_year, copies, copies]
    );
    return result.insertId;
}
module.exports = {
    createBook
};