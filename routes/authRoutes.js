const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { registerUser, loginUser, logoutUser, getMe } = require('../controllers/authController.js');
const { verifyToken } = require('../middlewares/authMiddlewares.js');
const { logEvent } = require('../utils/logger.js');

//limiter to prevent too many lgins or register by ip
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.AUTH_RATE_LIMIT) || 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: async (req, res) => {
        await logEvent(req, 'RATE_LIMITED', {
            email: req.body && req.body.email,
            details: req.originalUrl
        });
        return res.status(429).json({ message: 'Too many attempts, please try again in 15 minutes.' });
    }
});

const router = express.Router();

//user getting their profile
router.get('/me', verifyToken, getMe);

//registration route
router.post('/register', authLimiter, registerUser);

//login route
router.post('/login', authLimiter, loginUser);

//logout route
router.post('/logout', logoutUser);

module.exports = router;