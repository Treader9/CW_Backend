const express = require('express');
const { addBook, GetBooks, getBook } = require('../controllers/bookController.js');
const {verifyRole} = require('../middlewares/authMiddlewares.js');

const router = express.Router();

router.get('/', GetBooks);
router.get('/:id', getBook)
router.post('/', verifyRole('LIBRARIAN', 'ADMIN'), addBook);

module.exports = router;