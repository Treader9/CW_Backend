const express = require('express');
const {addClub, getClubs, getClub,
    requestJoin, getJoinRequests, decideJoinRequest, getMembers, leaveClub
} = require('../controllers/clubController');
const {verifyToken, verifyRole} = require('../middlewares/authMiddlewares.js')

const router = express.Router();

router.get('/', getClubs);
router.get('/:id', getClub);
router.post('/', verifyRole('LIBRARIAN', 'ADMIN'), addClub);
router.post('/:id/join', verifyRole('USER'), requestJoin);
router.get('/:id/requests', verifyToken, getJoinRequests);
router.patch('/:id/requests/:userId', verifyToken, decideJoinRequest);
router.get('/:id/members', verifyToken, getMembers);    
router.delete('/:id/membership', verifyRole('USER'), leaveClub);

module.exports=router;