const {db} = require('../db.js');

async function createClub(name, description, ownerId, memberIds, createdBy){
    const [insert] = await db.execute(
        'INSERT INTO clubs (name, description, owner_id, created_by) VALUES (?, ?, ?, ?)',
        [name, description, ownerId, createdBy]
    );
    const clubId = insert.insertId;

    try {
        await db.execute(
            "INSERT INTO club_members (club_id, user_id, role, status) VALUES (?, ?, 'OWNER', 'ACTIVE')",
            [clubId, ownerId]
        );
        for (const memberId of memberIds){
            await db.execute(
                "INSERT INTO club_members (club_id, user_id, role, status) VALUES (?, ?, 'MEMBER', 'ACTIVE')",
                [clubId, memberId]
            );
        }
    } catch (error) {
        await db.execute('DELETE FROM clubs WHERE id = ?', [clubId]);
        throw error;
    }
    return clubId;
}

async function getClubById(id) {
    const [rows] = await db.execute(
        `SELECT c.id, c.name, c.description, c.created_at,
                c.owner_id, u.full_name AS owner_name,
                (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.id AND m.status = 'ACTIVE') AS members
        FROM clubs c
        JOIN users u ON u.id = c.owner_id
        WHERE c.id =?`,
        [id]
    );
    return rows[0] || null;
}

async function listClubs (){
    const [rows] = await db.execute(
        `SELECT c.id, c.name, c.description, u.full_name AS owner_name,
                (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.id AND m.status = 'ACTIVE') AS members
        FROM clubs c
        JOIN users u ON u.id = c.owner_id
        ORDER BY c.name`
    );
    return rows;
}

module.exports = {createClub, getClubById, listClubs}