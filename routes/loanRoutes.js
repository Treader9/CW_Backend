const express = require('express');
const {requestBorrow, getMyLoans, listAllLoans, confirmPickup, confirmReturn} = require ('../controllers/loanController');
const{verifyRole}= require ('../middlewares/authMiddlewares');

const router = express.Router();

//User borrowing
router.post('/', verifyRole(['USER']), requestBorrow);

//user finding out if they have any laons recorded
router.get('/me', verifyRole(['USER']), getMyLoans);

//Librarian or admin looking at all current loans
router.get('/', verifyRole(['LIBRARIAN', 'ADMIN']), listAllLoans);

//librarian confirming a book is ready for pickup
router.patch('/:id/pickup', verifyRole(['LIBRARIAN', 'ADMIN']), confirmPickup);

//librarian or admin confirming a book's return
router.patch('/:id/return', verifyRole(['LIBRARIAN', 'ADMIN']), confirmReturn);

module.exports =router;