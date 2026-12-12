const jwt = require('jsonwebtoken');

//Token siging with user's id and their role in JWT
const signToken = (userId, role, fingerprint) => {
    return jwt.sign({ userId, role, fp: fingerprint },
         process.env.JWT_SECRET, 
         { expiresIn: process.env.JWT_EXPIRES_IN });
};
module.exports = { signToken };