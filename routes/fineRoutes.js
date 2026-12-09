const express = require('express');
const { getMyFines } = require('../controllers/loanController.js');
const { verifyToken, verifyRole } = require('../middlewares/authMiddlewares.js');
const { getAllFines, confirmFinePaid } = require('../controllers/librarianController.js');

const router = express.Router();

router.get('/me', verifyToken, getMyFines);
router.get('/', verifyRole('LIBRARIAN', 'ADMIN'), getAllFines);
router.patch('/:id/paid', verifyRole('LIBRARIAN', 'ADMIN'), confirmFinePaid);

module.exports = router;