const express = require('express');
const cookieparser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes.js');
const bookRoutes = require('./routes/bookRoutes.js');
const loanRoutes = require('./routes/loanRoutes.js');
const fineRoutes = require('./routes/fineRoutes.js');

const app = express();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // Limit each IP to 300 requests per `window` (here, per 15 minutes)
    message: 'Too many requests from this IP, please try again later.',
});

app.use(cors({
    origin: 'http://localhost:5500',
    credentials: true,
}));

app.use(limiter);
app.use(express.json());
app.use(cookieparser());

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/fines', fineRoutes)

module.exports = {app}