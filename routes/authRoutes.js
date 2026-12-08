const express = require('express');
const {rateLimit} = require('express-rate-limit');
const { registerUser, loginUser, logoutUser, getMe } = require('../controllers/authController.js');
const { verifyToken, verifyRole } = require('../middlewares/authMiddlewares.js');
    
const authlimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per `window` (here, per 15 minutes)
    message: 'Too many login attempts, please try again later.',
});

const router = express.Router();


router.get('/me', verifyToken, getMe);
router.post('/register', authlimiter, registerUser);
router.post('/login', authlimiter, loginUser);
router.post('/logout', logoutUser);

module.exports = router;