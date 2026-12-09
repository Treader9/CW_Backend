const express = require('express');
const { getDeletionRequests, reviewDeletionRequest } = require('../controllers/deletionController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');

const router = express.Router();
router.get('/deletion-requests', verifyRole('ADMIN'), getDeletionRequests);
router.patch('/deletion-requests/:id', verifyRole('ADMIN'), reviewDeletionRequest);

module.exports = router;