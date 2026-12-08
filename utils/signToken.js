const jwt = require('jsonwebtoken');
const signToken = (userId, role) => {
    return jwt.sign({ userId, role },
         process.env.JWT_SECRET, 
         { expiresIn: process.env.JWT_EXPIRES_IN });
};
module.exports = { signToken };