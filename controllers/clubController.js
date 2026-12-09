const {createClub, getClubById, listClubs} = require('../models/clubModel');
const{getUserById} = require('../models/userModel');
const{Min_Members, Max_Members} = require('../utils/clubRules.js');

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

module.exports ={ addClub, getClubs, getClub}