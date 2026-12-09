const express = require('express');
const {addClub, getClubs, getClub} = require('../controllers/clubController');
const {verifyRole} = require('../middlewares/authMiddlewares.js')

const router = express.Router();

router.get('/', getClubs);
router.get('/:id', getClub);
router.post('/', verifyRole('LIBRARIAN', 'ADMIN'), addClub);

module.exports=router;