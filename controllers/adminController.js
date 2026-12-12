const bcrypt = require('bcrypt');
const { createUser, getUserById, searchUsers, updateUserRole, updateUserDetails } = require('../models/userModel.js');
const { sanitizeInput, validateRequired, validateEmail, validatePassword, validateFullName } = require('../utils/validators.js');
const { logEvent } = require('../utils/logger.js');
const {listLogs} =require('../models/logModel.js')

const ROLES = ['USER', 'LIBRARIAN', 'ADMIN'];

//make sure all inputs are positive
const toId = (value) => {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
};

//list all users
const listUsers = async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const role = req.query.role;

    if (q.length > 100) return res.status(400).json({ error: 'Search must be at most 100 characters' });
    if (role !== undefined && !ROLES.includes(role)) {
        return res.status(400).json({ error: `role must be one of: ${ROLES.join(', ')}` });
    }

    try {
        const users = await searchUsers(q, role);
        return res.status(200).json({ users });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load users' });
    }
};

//create a librarian
const createLibrarian = async (req, res) => {
    const { email, password, full_Name } = req.body || {};
    const cleanEmail = sanitizeInput(email);
    const cleanName = typeof full_Name === 'string' ? full_Name.trim() : '';

    const error =
        validateRequired({ email: cleanEmail, password, full_Name: cleanName }, ['email', 'password', 'full_Name']) ||
        validateEmail(cleanEmail) ||
        validatePassword(password) ||
        validateFullName(cleanName);
    if (error) return res.status(400).json({ error });

    try {
        const password_hash = await bcrypt.hash(password, 12);
        const id = await createUser(cleanEmail, password_hash, cleanName, 'LIBRARIAN');
        await logEvent(req, 'LIBRARIAN_CREATED', { userId: req.user.id, email: cleanEmail, details: `new id ${id}` });
        return res.status(201).json({
            message: 'Librarian created',
            user: { id, email: cleanEmail, full_name: cleanName, role: 'LIBRARIAN' }
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
        console.error(err);
        return res.status(500).json({ error: 'Could not create librarian' });
    }
};

//change the role of a useror librarian
const changeRole = async (req, res) => {
    const id = toId(req.params.id);
    const { role } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Invalid user id' });
    if (!ROLES.includes(role)) return res.status(400).json({ error: `role must be one of: ${ROLES.join(', ')}` });

    if (id === req.user.id) return res.status(409).json({ error: 'You cannot change your own role' });

    try {
        const changed = await updateUserRole(id, role);
        if (!changed) return res.status(404).json({ error: 'User not found' });
        const user = await getUserById(id);
        await logEvent(req, 'ROLE_CHANGED', { userId: req.user.id, details: `user ${req.params.id} -> ${role}` });
        return res.status(200).json({ message: 'Role updated.', user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not update role' });
    }
};

//edit a user
const editUser = async (req, res) => {
    const id = toId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid user id' });
    const { email, full_Name } = req.body || {};
    if (email === undefined && full_Name === undefined) {
        return res.status(400).json({ error: 'Send email and/or full_Name to change' });
    }

    try {
        const current = await getUserById(id);
        if (!current) return res.status(404).json({ error: 'User not found' });

        const newEmail = email !== undefined ? sanitizeInput(email) : current.email;
        const newName = full_Name !== undefined && typeof full_Name === 'string' ? full_Name.trim() : current.full_name;

        const error = validateEmail(newEmail) || validateFullName(newName);
        if (error) return res.status(400).json({ error });

        await updateUserDetails(id, newEmail, newName);
        const user = await getUserById(id);
        await logEvent(req, 'USER_EDITED', { userId: req.user.id, details: `user ${req.params.id}` });
        return res.status(200).json({ message: 'User updated', user });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
        console.error(err);
        return res.status(500).json({ error: 'Could not update user' });
    }
};

//get logs for admin
const getLogs = async (req, res) => {
    const event = req.query.event || null;
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    try {
        const logs = await listLogs({ event, limit });
        return res.status(200).json({ logs });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { listUsers, createLibrarian, changeRole, editUser, getLogs };