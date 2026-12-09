const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { getUserByEmail, getUserById } = require('../models/userModel.js');
const {
    createDeletionRequest, getPendingRequestForUser, getDeletionRequestById, listDeletionRequests,
    closeDeletionRequest, getDeletionBlockers, hasLoanHistory, deleteUser, anonymiseUser
} = require('../models/deletionModel.js');

const requestDeletion = async (req, res) => {
    const { password, reason } = req.body || {};
    if (typeof password !== 'string' || !password) {
        return res.status(400).json({ error: 'Please confirm with your password' });
    }
    if (reason !== undefined && (typeof reason !== 'string' || reason.length > 500)) {
        return res.status(400).json({ error: 'Reason must be text of at most 500 characters' });
    }

    try {
        // getUserById has no password_hash, so look the user up by email to check the password
        const basic = await getUserById(req.user.id);
        const user = await getUserByEmail(basic.email);
        if (!(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: 'Password is incorrect' });
        }

        if (await getPendingRequestForUser(user.id)) {
            return res.status(409).json({ error: 'You already have a pending deletion request' });
        }

        await createDeletionRequest(user.id, user.email, reason ? reason.trim() : null);
        return res.status(201).json({ message: 'Deletion request sent. An admin will review it.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not send request' });
    }
};

const getDeletionRequests = async (req, res) => {
    const status = req.query.status || 'PENDING';
    if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
        return res.status(400).json({ error: 'status must be PENDING, APPROVED or REJECTED' });
    }
    try {
        const requests = await listDeletionRequests(status);
        return res.status(200).json({ requests });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load requests' });
    }
};

const reviewDeletionRequest = async (req, res) => {
    const id = Number(req.params.id);
    const { decision } = req.body || {};
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid request id' });
    if (decision !== 'APPROVE' && decision !== 'REJECT') {
        return res.status(400).json({ error: 'decision must be APPROVE or REJECT' });
    }

    try {
        const request = await getDeletionRequestById(id);
        if (!request) return res.status(404).json({ error: 'Request not found' });
        if (request.status !== 'PENDING') {
            return res.status(409).json({ error: `Request is already ${request.status}` });
        }

        if (decision === 'REJECT') {
            await closeDeletionRequest(id, 'REJECTED', req.user.id);
            return res.status(200).json({ message: 'Request rejected' });
        }

        // APPROVE: check nothing is blocking it
        const blockers = await getDeletionBlockers(request.user_id);
        const problems = [];
        if (blockers.openLoans) problems.push(`${blockers.openLoans} book(s) not returned`);
        if (blockers.unpaidFines) problems.push(`${blockers.unpaidFines} unpaid fine(s)`);
        if (blockers.ownedClubs) problems.push(`owns ${blockers.ownedClubs} club(s)`);
        if (problems.length) {
            return res.status(409).json({ error: `Cannot delete yet: ${problems.join(', ')}` });
        }

        // Close the request first, while user_id still points at the account
        await closeDeletionRequest(id, 'APPROVED', req.user.id);

        if (await hasLoanHistory(request.user_id)) {
            // Keep the row for the library's records, wipe the person
            const scrambled = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
            await anonymiseUser(request.user_id, scrambled);
            return res.status(200).json({ message: 'Account anonymised (loan history kept)' });
        }

        await deleteUser(request.user_id);
        return res.status(200).json({ message: 'Account deleted' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not review request' });
    }
};

module.exports = { requestDeletion, getDeletionRequests, reviewDeletionRequest };