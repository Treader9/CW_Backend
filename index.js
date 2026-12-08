const express = require('express');
const cookieparser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const app = express();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // Limit each IP to 300 requests per `window` (here, per 15 minutes)
    message: 'Too many requests from this IP, please try again later.',
});

app.use(express.json());
app.use(cookieparser());

const authRoutes = require('./routes/authRoutes.js');
app.use('/api/auth', authRoutes);

app.use(cors({
    origin: 'http://localhost:5500',
    credentials: true,
}));


app.use(limiter);


module.exports = {
    app
}