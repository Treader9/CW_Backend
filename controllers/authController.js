const bcrypt = require('bcrypt');
const { createUser } = require('../models/userModel.js');

async function registerUser(req, res) {
    const{ email, password, full_Name } =req.body;
    const password_hash = await bcrypt.hash(password, 12);
    const id = await createUser(email, password_hash, full_Name);

    res.status(201).json({ message: 'User registered successfully', user: id, email, full_Name });
}

module.exports = { registerUser };