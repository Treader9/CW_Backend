const {createBook} = require('../models/bookModel.js');
const {validateBook} = require('../utils/validators.js');

const addBook = async (req, res) => {
    const body = req.body || {};

    const error = validateBook(body);
    if (error) {
        return res.status(400).json({ error });
    }

    const book ={
        isbn: body.isbn !== undefined ? String(body.isbn).replace(/[-\s]/g, '') : null,
        title: body.title.trim(),
        author: body.author.trim(),
        genre: body.genre !== undefined ? String(body.genre).trim() : null,
        description: body.description !== undefined ? String(body.description).trim() : null,
        published_year: body.published_year !== undefined ? (body.published_year) : null,
        copies: body.copies !== undefined ? (body.copies) : 1
    }

    try {
        const id = await createBook(book);
        res.status(201).json({ 
            message: 'Book added',
             book: {id, ...book, available_copies: book.copies}
             });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Book with this ISBN already exists' });
        }
        console.error(error);
        return res.status(500).json({ error: 'could not add book' });
    }
};
module.exports = { addBook };