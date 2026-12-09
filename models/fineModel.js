const {db} = require('../db.js');

async function getUnpaidTotal(userid) {
    const [[row]] = await db.execute(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM fines WHERE user_id =? AND status = 'UNPAID'",
        [userid]
    );
    return Number(row.total);
}

module.exports={getUnpaidTotal}