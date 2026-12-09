const bcrypt = require('bcrypt');
const { createUser, getUserById, searchUsers, updateUserRole, updateUserDetails } = require('../models/userModel.js');
const { sanitizeInput, validateRequired, validateEmail, validatePassword, validateFullName } = require('../utils/validators.js');

const ROLES = ['USER', 'LIBRARIAN', 'ADMIN'];

const toId = (value) => {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
};

// Admin + Librarian: GET /api/admin/users?q=sara&role=USER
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

// Admin: POST /api/admin/librarians   body: { email, password, full_Name }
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

// Admin: PATCH /api/admin/users/:id/role   body: { role }
const changeRole = async (req, res) => {
    const id = toId(req.params.id);
    const { role } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Invalid user id' });
    if (!ROLES.includes(role)) return res.status(400).json({ error: `role must be one of: ${ROLES.join(', ')}` });

    // Stops an admin removing their own admin rights by mistake
    if (id === req.user.id) return res.status(409).json({ error: 'You cannot change your own role' });

    try {
        const changed = await updateUserRole(id, role);
        if (!changed) return res.status(404).json({ error: 'User not found' });
        const user = await getUserById(id);
        return res.status(200).json({ message: 'Role updated. It applies at their next login.', user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not update role' });
    }
};

// Admin: PATCH /api/admin/users/:id   body: { email?, full_Name? }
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

        // Keep the current value for anything not sent
        const newEmail = email !== undefined ? sanitizeInput(email) : current.email;
        const newName = full_Name !== undefined && typeof full_Name === 'string' ? full_Name.trim() : current.full_name;

        const error = validateEmail(newEmail) || validateFullName(newName);
        if (error) return res.status(400).json({ error });

        await updateUserDetails(id, newEmail, newName);
        const user = await getUserById(id);
        return res.status(200).json({ message: 'User updated', user });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
        console.error(err);
        return res.status(500).json({ error: 'Could not update user' });
    }
};

module.exports = { listUsers, createLibrarian, changeRole, editUser };