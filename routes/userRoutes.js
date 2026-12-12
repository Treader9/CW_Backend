const express = require('express');
const { requestDeletion } = require('../controllers/deletionController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');

const router = express.Router();

//User requests profile deletion
router.post('/me/deletion-request', verifyRole(['USER']), requestDeletion);

module.exports = router;