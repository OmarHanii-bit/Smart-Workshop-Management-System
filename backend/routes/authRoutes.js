const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { notify } = require('../utils/notify');
const { deleteOwnAccount, AccountError } = require('../utils/account');

const ROLES = ['Customer', 'Mechanic', 'Manager', 'Admin'];
const STAFF_ROLES = ['Manager', 'Admin'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status
    };
}

function signToken(user) {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
    return jwt.sign(
        { userId: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
}

router.post('/register', async (req, res) => {
    try {
        const fullName = String(req.body.fullName || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        const phone = String(req.body.phone || '').trim();
        const role = ROLES.includes(req.body.role) ? req.body.role : 'Customer';
        const inviteCode = String(req.body.inviteCode || '').trim();

        if (!fullName || !email || !password || !phone)
            return res.status(400).json({ message: 'All fields are required' });
        if (fullName.length < 2 || fullName.length > 100)
            return res.status(400).json({ message: 'Enter your full name (2–100 characters)' });
        if (!EMAIL_RE.test(email))
            return res.status(400).json({ message: 'Enter a valid email address' });
        if (password.length < 8 || !/[A-Za-z]/.test(password) || /\d/.test(password) === false)
            return res.status(400).json({ message: 'Password must be at least 8 characters and include a letter and a number' });
        if (phone.length < 7 || phone.length > 30)
            return res.status(400).json({ message: 'Enter a valid phone number' });

        if (STAFF_ROLES.includes(role)) {
            const expected = String(process.env.STAFF_INVITE_CODE || '').trim();
            if (!expected)
                return res.status(503).json({ message: 'Staff registration is not configured on this server' });
            if (inviteCode !== expected)
                return res.status(403).json({ message: 'A valid staff invite code is required for Manager and Admin accounts' });
        }

        if (await User.findOne({ email }))
            return res.status(409).json({ message: 'An account with this email already exists' });

        const user = await User.create({
            fullName,
            email,
            password: await bcrypt.hash(password, 12),
            phone,
            role
        });

        await notify(user._id, {
            type: 'account',
            title: `Welcome to New Care, ${user.fullName.split(' ')[0]}!`,
            message: role === 'Customer'
                ? 'Your Smart Workshop account is ready. Book a service, track progress and ask our AI assistant anything.'
                : role === 'Mechanic'
                    ? 'Your Mechanic workspace is ready. Assigned jobs will appear under My jobs with customer details and notes.'
                    : `Your ${role} workspace is ready. Open your overview to see bookings, payments and jobs that need attention today.`,
            link: role === 'Customer' ? 'home' : role === 'Mechanic' ? 'jobs' : 'overview'
        });

        const token = signToken(user);
        return res.status(201).json({
            message: 'Account created successfully',
            token,
            user: publicUser(user)
        });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
        console.error('Register error:', error.message);
        return res.status(500).json({ message: 'Server error' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        const requestedRole = ROLES.includes(req.body.role) ? req.body.role : null;
        if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(401).json({ message: 'Invalid email or password' });
        if (user.status !== 'Active') return res.status(403).json({ message: 'Your account has been blocked. Contact a workshop administrator.' });
        if (requestedRole && requestedRole !== user.role) {
            return res.status(403).json({ message: `This account is registered as ${user.role}, not ${requestedRole}. Select the ${user.role} role and try again.` });
        }

        const token = signToken(user);
        return res.json({ message: 'Login successful', token, user: publicUser(user) });
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ message: 'Server error' });
    }
});

router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'Account not found' });
        res.json({ user: publicUser(user) });
    } catch (error) {
        res.status(500).json({ message: 'Could not load profile' });
    }
});

router.patch('/password', protect, async (req, res) => {
    try {
        const currentPassword = String(req.body.currentPassword || '');
        const newPassword = String(req.body.newPassword || '');
        if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
            return res.status(400).json({ message: 'New password must be at least 8 characters and include a letter and a number' });
        }
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'Account not found' });
        if (!(await bcrypt.compare(currentPassword, user.password))) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }
        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Password update error:', error.message);
        res.status(500).json({ message: 'Could not update password' });
    }
});

router.delete('/account', protect, async (req, res) => {
    try {
        const password = String(req.body.password || '');
        const confirmation = String(req.body.confirmation || '').trim().toUpperCase();
        if (confirmation !== 'DELETE') {
            return res.status(400).json({ message: 'Type DELETE to confirm permanent account removal' });
        }
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'Account not found' });
        if (!(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Password is incorrect' });
        }
        await deleteOwnAccount(user);
        res.json({ message: 'Your account has been permanently deleted' });
    } catch (error) {
        if (error instanceof AccountError) return res.status(error.status).json({ message: error.message });
        console.error('Delete account error:', error.message);
        res.status(500).json({ message: 'Could not delete account' });
    }
});

module.exports = router;
