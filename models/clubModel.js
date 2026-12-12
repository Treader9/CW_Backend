const {db} = require('../db.js');
const { app } = require('../index.js');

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

async function getMembership(clubId, userId){
    const [rows] = await db.execute(
        'SELECT * FROM club_members WHERE club_id = ? AND user_id = ?',
        [clubId, userId]
    );
    return rows[0] || null;
}

async function addJoinRequest(clubId, userId) {
    await db.execute(
        "INSERT INTO club_members (club_id, user_id, role, status) VALUES (?, ?, 'MEMBER', 'REQUESTED')",
        [clubId, userId]
    );
}

async function listJoinRequests(clubId) {
    const [rows] = await db.execute(
        `SELECT u.id AS user_id, u.full_name, m.created_at AS requested_at
         FROM club_members m JOIN users u ON u.id = m.user_id
         WHERE m.club_id = ? AND m.status = 'REQUESTED'
         ORDER BY m.created_at`,
        [clubId]
    );
    return rows;
}

async function approveJoinRequest(clubId, userId) {
    const [result] = await db.execute(
        "UPDATE club_members SET status = 'ACTIVE' WHERE club_id = ? AND user_id = ? AND status = 'REQUESTED'",
        [clubId, userId]
    );
    return result.affectedRows;
}

async function rejectJoinRequest(clubId, userId) {
    const [result] = await db.execute(
        "DELETE FROM club_members WHERE club_id = ? AND user_id = ? AND status = 'REQUESTED'",
        [clubId, userId]
    );
    return result.affectedRows;
}

async function listMembers(clubId) {
    const [rows] = await db.execute(
        `SELECT u.id AS user_id, u.full_name, m.role
         FROM club_members m JOIN users u ON u.id = m.user_id
         WHERE m.club_id = ? AND m.status = 'ACTIVE'
         ORDER BY m.role, u.full_name`,
        [clubId]
    );
    return rows;
}

async function removeMember(clubId, userId) {
    const [result] = await db.execute(
        "DELETE FROM club_members WHERE club_id = ? AND user_id = ? AND role = 'MEMBER'",
        [clubId, userId]
    );
    return result.affectedRows;
}

module.exports = {createClub, getClubById, listClubs,
    getMembership, addJoinRequest, listJoinRequests, approveJoinRequest,
    rejectJoinRequest, listMembers, removeMember
}