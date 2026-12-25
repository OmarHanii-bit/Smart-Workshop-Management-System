const express = require('express');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { protect, allow, adminOnly, opsOnly } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

// Operational staff (admin + manager) can load active mechanics for job assignment.
router.get('/mechanics', opsOnly, async (req, res) => {
    try {
        const mechanics = await User.find({ role: 'Mechanic', status: 'Active' })
            .select('fullName email phone role status')
            .sort({ fullName: 1 })
            .lean();
        const workload = await Booking.aggregate([
            { $match: { mechanic: { $in: mechanics.map(m => m._id) }, status: { $in: ['Confirmed', 'In Progress'] } } },
            { $group: { _id: '$mechanic', activeJobs: { $sum: 1 } } }
        ]);
        const workloadMap = new Map(workload.map(row => [String(row._id), row.activeJobs]));
        res.json(mechanics.map(mechanic => ({ ...mechanic, activeJobs: workloadMap.get(String(mechanic._id)) || 0 })));
    } catch (error) {
        res.status(500).json({ message: 'Could not load mechanics' });
    }
});

// Admin: all team and customer accounts.
router.get('/', adminOnly, async (req, res) => {
    try {
        const filter = req.query.role && ['Customer', 'Mechanic', 'Manager', 'Admin'].includes(req.query.role)
            ? { role: req.query.role } : {};
        const rows = await User.find(filter)
            .select('fullName email phone role status createdAt')
            .sort({ createdAt: -1 });
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Could not load accounts' });
    }
});

router.patch('/:id', adminOnly, async (req, res) => {
    try {
        const updates = {};
        if (req.body.status !== undefined) {
            if (!['Active', 'Blocked'].includes(req.body.status))
                return res.status(400).json({ message: 'Invalid account status' });
            updates.status = req.body.status;
        }
        if (req.body.role !== undefined) {
            if (!['Customer', 'Mechanic', 'Manager', 'Admin'].includes(req.body.role))
                return res.status(400).json({ message: 'Invalid role' });
            updates.role = req.body.role;
        }
        if (!Object.keys(updates).length) return res.status(400).json({ message: 'No valid account fields provided' });
        if (String(req.params.id) === String(req.user.userId) && (updates.status === 'Blocked' || (updates.role && updates.role !== 'Admin'))) {
            return res.status(400).json({ message: 'You cannot block or demote your own admin account' });
        }
        const target = await User.findById(req.params.id);
        if (!target) return res.status(404).json({ message: 'Account not found' });

        if (target.role === 'Admin' && (updates.role && updates.role !== 'Admin' || updates.status === 'Blocked')) {
            const otherAdmins = await User.countDocuments({ role: 'Admin', status: 'Active', _id: { $ne: target._id } });
            if (otherAdmins === 0) return res.status(409).json({ message: 'At least one active administrator must remain' });
        }

        Object.assign(target, updates);
        await target.save();
        res.json({
            _id: target._id,
            fullName: target.fullName,
            email: target.email,
            phone: target.phone,
            role: target.role,
            status: target.status
        });
    } catch (error) {
        res.status(400).json({ message: 'Could not update account' });
    }
});

module.exports = router;
