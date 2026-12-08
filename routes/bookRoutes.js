const express = require('express');
const { addBook } = require('../controllers/bookController.js');
const {verifyRole} = require('../middlewares/authMiddlewares.js');

const router = express.Router();

router.post('/', verifyRole('LIBRARIAN', 'ADMIN'), addBook);

module.exports = router;