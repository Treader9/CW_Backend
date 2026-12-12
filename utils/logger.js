const {db} = require('../db.js');

const cut = (value, max) => (value === null || value === undefined ? null : String(value).slice(0, max));

//creates a log event to be recorded into table
const logEvent = async (req, event, { userId = null, email = null, details = null } = {}) => {
    const ip = req ? req.ip : null;
    const agent = req ? req.get('user-agent') : null;

    console.log(`[SECURITY] ${new Date().toISOString()} ${event} user=${userId ?? '-'} email=${email ?? '-'} ip=${ip ?? '-'} ${details ?? ''}`);

    try {
        await db.execute(
            'INSERT INTO security_logs (event, user_id, email, ip, user_agent, details) VALUES (?, ?, ?, ?, ?, ?)',
            [cut(event, 40), userId, cut(email, 255), cut(ip, 45), cut(agent, 255), cut(details, 500)]
        );
    } catch (err) {
        console.error('Could not write security log:', err.message);
    }
};

module.exports = { logEvent };