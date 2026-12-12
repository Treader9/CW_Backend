const express = require('express');
const { getDeletionRequests, reviewDeletionRequest } = require('../controllers/deletionController.js');
const { verifyRole } = require('../middlewares/authMiddlewares.js');
const { listUsers, createLibrarian, changeRole, editUser, getLogs } = require('../controllers/adminController.js');

const router = express.Router();

//Admin reviewing deletion requests
router.get('/deletion-requests', verifyRole(['ADMIN']), getDeletionRequests);

//admin reviewing specific deletion request
router.patch('/deletion-requests/:id', verifyRole(['ADMIN']), reviewDeletionRequest);

//admin or librarian getting all users
router.get('/users', verifyRole(['ADMIN', 'LIBRARIAN']), listUsers);

//admin creating a librarian
router.post('/librarians', verifyRole(['ADMIN']), createLibrarian);

//admin changing a role
router.patch('/users/:id/role', verifyRole(['ADMIN']), changeRole);

//admin editing a user
router.patch('/users/:id', verifyRole(['ADMIN']), editUser);

//admin getting logs
router.get('/logs', verifyRole(["ADMIN"]), getLogs);

module.exports = router;