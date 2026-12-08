const express = require('express');
const { registerUser, loginUser, logoutUser, getMe } = require('../controllers/authController.js');
const { verifyToken, verifyRole } = require('../middlewares/authMiddlewares.js');

const router = express.Router();

router.get('/me', verifyToken, getMe);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);

module.exports = router;