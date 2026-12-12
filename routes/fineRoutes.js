const express = require('express');
const { getMyFines } = require('../controllers/loanController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');
const { getAllFines, confirmFinePaid } = require('../controllers/librarianController.js');

const router = express.Router();

//user getting personal fines
router.get('/me', verifyRole(['USER']), getMyFines);

//librarian or admin getting all current fines in systme
router.get('/', verifyRole(['LIBRARIAN', 'ADMIN']), getAllFines);

//librarian or admin confirming a fine is paid
router.patch('/:id/paid', verifyRole(['LIBRARIAN', 'ADMIN']), confirmFinePaid);

module.exports = router;