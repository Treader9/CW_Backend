const {signToken} = require('../utils/signToken.js');
const { createUser, getUserByEmail, getUserById } = require('../models/userModel.js');
const bcrypt = require('bcrypt'); 
const {
    sanitizeInput,
    validateRequired,
    validateEmail,
    validatePassword,
    validateFullName
} = require('../utils/validators.js');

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
        
        const token = signToken(id, 'USER');

        res.cookie('jwt', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000 // 1 hour
        });

        return res.status(201).json({message: 'User registered successfully', user: {id, email: cleanEmail, full_name: cleanName, role: 'USER'}});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'Email already exists'});
        }
        console.error(error);
        return res.status(500).json({error: 'Registration Error'});
    }
}

const loginUser = async (req, res) => {
    const {email, password} = req.body || {};
    
    const cleanEmail = sanitizeInput(email);
    
    const requiredError = validateRequired(
        {email: cleanEmail, password},
        ['email', 'password']);
    if (requiredError) {
        return res.status(400).json({error: requiredError});
    }

    const emailError = validateEmail(cleanEmail);
    if (emailError) {
        return res.status(400).json({error: emailError});
    }

    try {
        const user = await getUserByEmail(cleanEmail);
        if (!user) {
            return res.status(404).json({error: 'Invalid email or password'});
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({error: 'Invalid email or password'});
        }

        const token = signToken(user.id, user.role);

        res.cookie('jwt', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000 // 1 hour
        });

        return res.status(200).json({message: 'Login successful', user: {id: user.id, email: user.email, full_name: user.full_name, role: user.role}});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: 'Login Error'});
    }
}

const logoutUser = (req, res) => {
    res.clearCookie('jwt', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    });
    return res.status(200).json({message: 'Logout successful'});
}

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