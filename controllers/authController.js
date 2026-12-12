const jwt = require('jsonwebtoken');
const { logEvent } = require('../utils/logger.js');
const {signToken} = require('../utils/signToken.js');
const { createUser, getUserByEmail, getUserById } = require('../models/userModel.js');
const bcrypt = require('bcrypt'); 
const { buildFingerprint } =require('../utils/fingerprint.js');
const {
    sanitizeInput,
    validateRequired,
    validateEmail,
    validatePassword,
    validateFullName
} = require('../utils/validators.js');
const { sessionCookie } = require('../utils/cookieOptions.js');

//registration
const registerUser = async (req, res) => {
    const {email, password, full_Name} = req.body || {};
    
    const cleanEmail = sanitizeInput(email);
    const cleanName = typeof full_Name === 'string' ? full_Name.trim() : '';
    
    const requiredError = validateRequired(
        {email: cleanEmail, password, full_Name: cleanName},
        ['email', 'password', 'full_Name']);
    if (requiredError) {
        return res.status(400).json({error: requiredError});
    }

    const emailError = validateEmail(cleanEmail);
    if (emailError) {
        return res.status(400).json({error: emailError});
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
        return res.status(400).json({error: passwordError});
    }
    
    const nameError = validateFullName(cleanName);
    if (nameError) {
        return res.status(400).json({error: nameError});
    }

    try {
        const password_hash = await bcrypt.hash(password, 12);
        const id = await createUser(cleanEmail, password_hash, cleanName);
        
        const token = signToken(id, 'USER', buildFingerprint(req));

        res.cookie('jwt', token, sessionCookie);
        await logEvent(req, 'REGISTER', { userId: id, email: cleanEmail });
        return res.status(201).json({message: 'User registered successfully', user: {id, email: cleanEmail, full_name: cleanName, role: 'USER'}});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'Email already exists'});
        }
        console.error(error);
        return res.status(500).json({error: 'Registration Error'});
    }
}

//logging in
const loginUser = async (req, res) => {
    const { email, password } = req.body || {};
    const missing = validateRequired({ email, password }, ['email', 'password']);
    if (missing) return res.status(400).json({ message: missing });

    const cleanEmail = sanitizeInput(email);
    try {
        const user = await getUserByEmail(cleanEmail);
        const ok = user && await bcrypt.compare(password, user.password_hash);

        if (!ok) {
            await logEvent(req, 'LOGIN_FAILED', {
                userId: user ? user.id : null,
                email: cleanEmail,
                details: user ? 'wrong password' : 'unknown email'
            });
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = signToken(user.id, user.role, buildFingerprint(req));
        res.cookie('jwt', token, sessionCookie);
        await logEvent(req, 'LOGIN_SUCCESS', { userId: user.id, email: user.email });

        return res.status(200).json({
            message: 'Logged in',
            user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

//logouts
const logoutUser = async (req, res) => {
    const decoded = req.cookies.jwt ? jwt.decode(req.cookies.jwt) : null;
    res.clearCookie('jwt', sessionCookie);
    await logEvent(req, 'LOGOUT', { userId: decoded ? decoded.userId : null });
    return res.status(200).json({ message: 'Logged out' });
};

//get personal profile
const getMe = async (req, res) => {
    try {
        const user = await getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.status(200).json({ user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load user' });
    }
};

module.exports = { registerUser, loginUser, logoutUser, getMe };