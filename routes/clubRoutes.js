const express = require('express');
const {addClub, getClubs, getClub,
    requestJoin, getJoinRequests, decideJoinRequest, getMembers, leaveClub, getMyClubs
} = require('../controllers/clubController');
const {verifyToken, verifyRole} = require('../middlewares/authMiddlewares.js');

const router = express.Router();

//Gets all clubs registred in library
router.get('/', getClubs);

//get clubs user is registred in
router.get('/me', verifyRole(['USER']), getMyClubs);

//get club by ID
router.get('/:id', getClub);

//Librarian or admin registring a club
router.post('/', verifyRole(['LIBRARIAN', 'ADMIN']), addClub);

//User requesting to join a club
router.post('/:id/join', verifyRole(['USER']), requestJoin);

//Club owner checking for join requests to club
router.get('/:id/requests', verifyToken, getJoinRequests);

//club owner deciding to approve or reject requests
router.patch('/:id/requests/:userId', verifyToken, decideJoinRequest);

//club owner getting registerd members
router.get('/:id/members', verifyToken, getMembers);    

// club member leaving club
router.delete('/:id/membership', verifyRole(['USER']), leaveClub);

module.exports=router;