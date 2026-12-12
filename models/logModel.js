const {db} = require('../db.js');

//model for listing security logs
const listLogs = async ({ event, limit }) => {
    let sql = 'SELECT id, event, user_id, email, ip, details, created_at FROM security_logs';
    const params = [];
    if (event) {
        sql += ' WHERE event = ?';
        params.push(event);
    }
    sql += ' ORDER BY created_at DESC, id DESC LIMIT ?';
    params.push(limit);
    const [rows] = await db.query(sql, params);
    return rows;
};

module.exports = { listLogs };