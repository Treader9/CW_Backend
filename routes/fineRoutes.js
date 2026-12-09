const express = require('express');
const { getMyFines } = require('../controllers/loanController.js');
const { verifyToken } = require('../middlewares/authMiddlewares.js');

const router = express.Router();
router.get('/me', verifyToken, getMyFines);

module.exports = router;