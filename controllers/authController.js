const bcrypt = require('bcrypt');
const { createUser, findUserByEmail } = require('../models/userModel.js');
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
    const cleanName = sanitizeInput(full_Name);
    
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

        return res.status(201).json({message: 'User registered successfully', user: {id, email: cleanEmail, full_name: cleanName, role: 'USER'}});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'Email already exists'});
        }
        console.error(error);
        return res.status(500).json({error: 'Registration Error'});
    }
}

module.exports = { registerUser };