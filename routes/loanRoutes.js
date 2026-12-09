const express = require('express');
const {requestBorrow, getMyLoans, listAllLoans, confirmPickup, confirmReturn, getMyFines} = require ('../controllers/loanController');
const{verifyRole, verifyToken}= require ('../middlewares/authMiddlewares');

const router = express.Router();

router.post('/', verifyRole('USER'), requestBorrow);
router.get('/me', verifyToken, getMyLoans);
router.get('/', verifyRole('LIBRARIAN', 'ADMIN'), listAllLoans);
router.patch('/:id/pickup', verifyRole('LIBRARIAN', 'ADMIN'), confirmPickup);
router.patch('/:id/return', verifyRole('LIBRARIAN', 'ADMIN'), confirmReturn);

module.exports =router;