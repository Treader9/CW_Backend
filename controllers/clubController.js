const {createClub, getClubById, listClubs,
    getMembership, addJoinRequest, listJoinRequests, approveJoinRequest, rejectJoinRequest, listMembers, removeMember
} = require('../models/clubModel');
const{getUserById} = require('../models/userModel');
const{Min_Members, Max_Members} = require('../utils/clubRules.js');

const toId = (value) => {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
};

const addClub = async (req, res) => {
    const {name, description , owner_id, member_ids} = req.body || {};

    if (typeof name !== 'string' || name.trim().length < 3 || name.trim().length >80){
        return res.status(400).json({ error: 'Name must be 3 to 80 characters' });
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 1000) {
        return res.status(400).json({ error: 'Description must be 10 to 1000 characters' });
    }
    if (!Number.isInteger(owner_id) || owner_id < 1) {
        return res.status(400).json({ error: 'owner_id must be a positive whole number' });
    }
    if (!Array.isArray(member_ids) || member_ids.some(id => !Number.isInteger(id) || id < 1)) {
        return res.status(400).json({ error: 'member_ids must be a list of user ids' });
    }

    const memberIds = [...new Set(member_ids)].filter(id => id !== owner_id);

    if (memberIds.length < Min_Members) {
        return res.status(400).json({ error: `A club needs the owner plus at least ${Min_Members} other members` });
    }
    if (memberIds.length + 1 > Max_Members) {
        return res.status(400).json({ error: `A club can have at most ${Max_Members} people` });
    }
    try {

        for (const id of [owner_id, ...memberIds]) {
            const user = await getUserById(id);
            if (!user) {
                return res.status(400).json({ error: `No user with id ${id}` });
            }
            if (user.role !== 'USER') {
                return res.status(400).json({ error: `User ${id} is staff; only readers can be in clubs` });
            }
        }


        const clubId = await createClub(name.trim(), description.trim(), owner_id, memberIds, req.user.id);
        const club = await getClubById(clubId);
        return res.status(201).json({ message: 'Club created', club });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'A club with this name already exists' });
        }
        console.error(error);
        return res.status(500).json({ error: 'Could not create club' });
    }
};

const getClubs = async(req, res) => {
    try {
        const clubs =await listClubs();
        return res.status(200).json({clubs});
    } catch (error){
        console.error(error);
        return res.status(500).json({error: 'could not load clubs'})
    }
};
const getClub = async(req, res)=>{
    const clubId = Number(req.params.id);
    if (!Number.isInteger(clubId) || clubId < 1) {
        return res.status(400).json({ error: 'Invalid club id' });
    }

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });
        return res.status(200).json({ club });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load club' });
    }
};

const requestJoin = async (req, res) => {
    const clubId = toId(req.params.id);
    if (!clubId) return res.status(400).json({ error: 'Invalid club id' });

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });

        const membership = await getMembership(clubId, req.user.id);
        if (membership) {
            const msg = membership.status === 'REQUESTED' ? 'You already asked to join' : 'You are already a member';
            return res.status(409).json({ error: msg });
        }
        if (club.members >= Max_Members) {
            return res.status(409).json({ error: 'This club is full' });
        }

        await addJoinRequest(clubId, req.user.id);
        return res.status(201).json({ message: 'Request sent to the club owner' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not send request' });
    }
};

const getJoinRequests = async (req, res) => {
    const clubId = toId(req.params.id);
    if (!clubId) return res.status(400).json({ error: 'Invalid club id' });

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });
        if (club.owner_id !== req.user.id) {
            return res.status(403).json({ error: 'Only the club owner can see join requests' });
        }

        const requests = await listJoinRequests(clubId);
        return res.status(200).json({ requests });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load requests' });
    }
};

const decideJoinRequest = async (req, res) => {
    const clubId = toId(req.params.id);
    const userId = toId(req.params.userId);
    const { decision } = req.body || {};
    if (!clubId || !userId) return res.status(400).json({ error: 'Invalid id' });
    if (decision !== 'ACCEPT' && decision !== 'REJECT') {
        return res.status(400).json({ error: 'decision must be ACCEPT or REJECT' });
    }

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });
        if (club.owner_id !== req.user.id) {
            return res.status(403).json({ error: 'Only the club owner can decide on requests' });
        }

        if (decision === 'ACCEPT') {
            if (club.members >= Max_Members) return res.status(409).json({ error: 'This club is full' });
            const changed = await approveJoinRequest(clubId, userId);
            if (!changed) return res.status(404).json({ error: 'No pending request from this user' });
            return res.status(200).json({ message: 'Member accepted' });
        }

        const removed = await rejectJoinRequest(clubId, userId);
        if (!removed) return res.status(404).json({ error: 'No pending request from this user' });
        return res.status(200).json({ message: 'Request rejected' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not update request' });
    }
};

const getMembers = async (req, res) => {
    const clubId = toId(req.params.id);
    if (!clubId) return res.status(400).json({ error: 'Invalid club id' });

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });

        const isStaff = req.user.role === 'LIBRARIAN' || req.user.role === 'ADMIN';
        const membership = await getMembership(clubId, req.user.id);
        const isMember = membership && membership.status === 'ACTIVE';
        if (!isStaff && !isMember) {
            return res.status(403).json({ error: 'Only club members can see the members list' });
        }

        const members = await listMembers(clubId);
        return res.status(200).json({ members });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load members' });
    }
};

const leaveClub = async (req, res) => {
    const clubId = toId(req.params.id);
    if (!clubId) return res.status(400).json({ error: 'Invalid club id' });

    try {
        const club = await getClubById(clubId);
        if (!club) return res.status(404).json({ error: 'Club not found' });
        if (club.owner_id === req.user.id) {
            return res.status(409).json({ error: 'The owner cannot leave the club' });
        }

        const removed = await removeMember(clubId, req.user.id);
        if (!removed) return res.status(404).json({ error: 'You are not a member of this club' });
        return res.status(200).json({ message: 'You left the club' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not leave club' });
    }
};

module.exports ={ addClub, getClubs, getClub, requestJoin, getJoinRequests, decideJoinRequest, getMembers, leaveClub};