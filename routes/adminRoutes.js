const express = require('express');
const { getDeletionRequests, reviewDeletionRequest } = require('../controllers/deletionController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');
const { listUsers, createLibrarian, changeRole, editUser } = require('../controllers/adminController.js');

const router = express.Router();
router.get('/deletion-requests', verifyRole('ADMIN'), getDeletionRequests);
router.patch('/deletion-requests/:id', verifyRole('ADMIN'), reviewDeletionRequest);
router.get('/users', verifyRole('ADMIN', 'LIBRARIAN'), listUsers);
router.post('/librarians', verifyRole('ADMIN'), createLibrarian);
router.patch('/users/:id/role', verifyRole('ADMIN'), changeRole);
router.patch('/users/:id', verifyRole('ADMIN'), editUser);

module.exports = router;