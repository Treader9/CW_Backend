const jwt = require('jsonwebtoken');
const { getUserById } = require('../models/userModel.js');
const { logEvent } = require('../utils/logger.js');
const{buildFingerprint}=require('../utils/fingerprint.js');
const {sessionCookie}=require('../utils/cookieOptions.js');

//JWT token verification
const verifyToken = async (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.status(401).json({ message: 'Not logged in' });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); // algorithm decided to prevent forged token attacks
    } catch (err) {
        await logEvent(req, 'INVALID_TOKEN', { details: err.message });
        res.clearCookie('jwt');
        return res.status(401).json({ message: 'Invalid or expired token' });
    }

    if (!decoded.fp || decoded.fp !== buildFingerprint(req)) {
        await logEvent(req, 'TOKEN_BINDING_FAILED', { userId: decoded.userId });
        res.clearCookie('jwt', sessionCookie);
        return res.status(401).json({ message: 'Session not valid on this device. Please log in again.' });
    }

    try {
        const user = await getUserById(decoded.userId);
        if (!user) {
            await logEvent(req, 'DELETED_USER_TOKEN', { userId: decoded.userId });
            res.clearCookie('jwt');
            return res.status(401).json({ message: 'Account no longer exists' });
        }
        req.user = { id: user.id, role: user.role };
        next();
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

//verify role either user, admin or librarian
const verifyRole = (allowedRoles) => {
    return (req, res, next) => {
        verifyToken(req, res, async () => {
            if (!allowedRoles.includes(req.user.role)) {
                await logEvent(req, 'ACCESS_DENIED', {
                    userId: req.user.id,
                    details: `${req.method} ${req.originalUrl} needs ${allowedRoles.join('/')}, has ${req.user.role}`
                });
                return res.status(403).json({ message: 'Access denied' });
            }
            next();
        });
    };
};

module.exports = { verifyToken, verifyRole };