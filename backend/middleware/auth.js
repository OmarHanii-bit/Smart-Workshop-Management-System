const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('fullName email phone role status');
        if (!user) return res.status(401).json({ message: 'Account no longer exists' });
        if (user.status !== 'Active') return res.status(403).json({ message: 'Your account has been blocked' });
        req.user = {
            userId: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status
        };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

function allow(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You do not have permission to perform this action' });
        }
        next();
    };
}

const adminOnly = allow('Admin');
const opsOnly = allow('Admin', 'Manager');

module.exports = { protect, allow, adminOnly, opsOnly };
