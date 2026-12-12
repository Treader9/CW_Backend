const express = require('express');
const { addBook, GetBooks, getBook } = require('../controllers/bookController.js');
const {verifyRole} = require('../middlewares/authMiddlewares.js');

const router = express.Router();

// get catalogue
router.get('/', GetBooks);

//get book by id (name, author)
router.get('/:id', getBook);

//librarian or admin to add books to catalogue
router.post('/', verifyRole(['LIBRARIAN', 'ADMIN']), addBook);

module.exports = router;