const express = require('express');
const { getDashboard } = require('../controllers/librarianController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');

const router = express.Router();
router.get('/dashboard', verifyRole('LIBRARIAN', 'ADMIN'), getDashboard);

module.exports = router;