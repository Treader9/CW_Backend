const express = require('express');
const {requestBorrow, getMyLoans} = require ('../controllers/loanController');
const{verifyRole, verifyToken}= require ('../middlewares/authMiddlewares');

const router = express.Router();

router.post('/', verifyRole('USER'), requestBorrow);
router.get('/me', verifyToken, getMyLoans);

module.exports =router;