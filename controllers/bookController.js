const {createBook, listBooks, getBookById} = require('../models/bookModel.js');
const {validateBook} = require('../utils/validators.js');

//add a book to catalogue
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
             book: {id: id, 
                title: book.title, 
                author: book.author,
                genre: book.genre,
                isbn: book.isbn,
                description: book.description,
                published_year: book.published_year,
                total_copies: book.copies,
                available_copies: book.copies}
             });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Book with this ISBN already exists' });
        }
        console.error(error);
        return res.status(500).json({ error: 'could not add book' });
    }
};

//get all books in catalogue
const GetBooks = async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : "";
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : "";
    const available = req.query.available === 'true';
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 20;

    if (q.length > 100) return res.status(400).json({ error: 'Search too long' });
    if (page < 1) return res.status(400).json({ error: 'Page must be atleast 1' });
    if (limit<1 || limit >100) return res.status(400).json({ error: 'Limit must be between 1 and 100' });

    try {
        const { rows, total } = await listBooks({ q, genre, available, limit, offset: (page-1)* limit});
        return res.status(200).json({ books: rows, total, page, limit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'could not fetch books' });
    }
};

//get book by id or certain parameter
const getBook = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Invalid book ID' });
    }
    try {
        const book = await getBookById(id);
        if(!book) return res.status(404).json({error: 'Book not found'});
        return res.status(200).json({book});
    } catch (error){
        console.error(error);
        return res.status(500).json({error: 'could not load book'});
    }
};

module.exports = { addBook, GetBooks, getBook };