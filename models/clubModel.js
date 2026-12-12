const {db} = require('../db.js');

//create a club function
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

//get club by its id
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

//list all clubs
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

// get all clubs members
async function getMembership(clubId, userId){
    const [rows] = await db.execute(
        'SELECT * FROM club_members WHERE club_id = ? AND user_id = ?',
        [clubId, userId]
    );
    return rows[0] || null;
}

//create a join request to a club
async function addJoinRequest(clubId, userId) {
    await db.execute(
        "INSERT INTO club_members (club_id, user_id, role, status) VALUES (?, ?, 'MEMBER', 'REQUESTED')",
        [clubId, userId]
    );
}

//lists all current join request to club
async function listJoinRequests(clubId) {
    const [rows] = await db.execute(
        `SELECT u.id AS user_id, u.full_name, u.email, m.created_at AS requested_at
         FROM club_members m JOIN users u ON u.id = m.user_id
         WHERE m.club_id = ? AND m.status = 'REQUESTED'
         ORDER BY m.created_at`,
        [clubId]
    );
    return rows;
}

//approve a join requst by owner
async function approveJoinRequest(clubId, userId) {
    const [result] = await db.execute(
        "UPDATE club_members SET status = 'ACTIVE' WHERE club_id = ? AND user_id = ? AND status = 'REQUESTED'",
        [clubId, userId]
    );
    return result.affectedRows;
}


//reject a join request to club by owner
async function rejectJoinRequest(clubId, userId) {
    const [result] = await db.execute(
        "DELETE FROM club_members WHERE club_id = ? AND user_id = ? AND status = 'REQUESTED'",
        [clubId, userId]
    );
    return result.affectedRows;
}

//list members in a club
async function listMembers(clubId) {
    const [rows] = await db.execute(
        `SELECT u.id AS user_id, u.full_name, m.role, u.email
         FROM club_members m JOIN users u ON u.id = m.user_id
         WHERE m.club_id = ? AND m.status = 'ACTIVE'
         ORDER BY m.role, u.full_name`,
        [clubId]
    );
    return rows;
}

//remove a member from club
async function removeMember(clubId, userId) {
    const [result] = await db.execute(
        "DELETE FROM club_members WHERE club_id = ? AND user_id = ? AND role = 'MEMBER'",
        [clubId, userId]
    );
    return result.affectedRows;
}

//get users registred club
const getClubsForUser = async (userId) => {
    const [rows] = await db.execute(
        'SELECT club_id, role, status FROM club_members WHERE user_id = ?',
        [userId]
    );
    return rows;
};

module.exports = {createClub, getClubById, listClubs,
    getMembership, addJoinRequest, listJoinRequests, approveJoinRequest,
    rejectJoinRequest, listMembers, removeMember, getClubsForUser
}