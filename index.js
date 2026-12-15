const express = require('express');
const cookieparser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes.js');
const bookRoutes = require('./routes/bookRoutes.js');
const loanRoutes = require('./routes/loanRoutes.js');
const fineRoutes = require('./routes/fineRoutes.js');
const clubRoutes = require('./routes/clubRoutes.js');
const userRoutes = require('./routes/userRoutes.js');
const adminRoutes = require('./routes/adminRoutes.js');
const librarianRoutes = require('./routes/librarianRoutes.js');
const preferenceRoutes = require('./routes/preferenceRoutes.js');

const app = express();
app.disable('x-powered-by');

//Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // Limit each IP to 300 requests per `window` (here, per 15 minutes)
    message: 'Too many requests from this IP, please try again later.',
});

//Resource sharing to the frontend
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5500').split(',');

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

//apply rate limiting to every request
app.use(limiter);

//read request bodies sent as json
app.use(express.json());

//read cookies browser sent and put them in cookies (middleware reads the jwt)
app.use(cookieparser());

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/fines', fineRoutes);
app.use('/api/clubs', clubRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/librarian', librarianRoutes);
app.use('/api/preferences', preferenceRoutes);

// to prevent unexcepted errors to print internal info
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
});

module.exports = {app}