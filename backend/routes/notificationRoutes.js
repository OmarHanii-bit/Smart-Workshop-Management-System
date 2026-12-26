const express = require('express');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
    try {
        const [items, unread] = await Promise.all([
            Notification.find({ user: req.user.userId }).sort({ createdAt: -1 }).limit(60).lean(),
            Notification.countDocuments({ user: req.user.userId, read: false })
        ]);
        res.json({ items, unread });
    } catch (error) {
        res.status(500).json({ message: 'Could not load notifications' });
    }
});

router.patch('/read-all', async (req, res) => {
    try {
        await Notification.updateMany({ user: req.user.userId, read: false }, { $set: { read: true } });
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Could not update notifications' });
    }
});

router.patch('/:id/read', async (req, res) => {
    try {
        const item = await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user.userId },
            { $set: { read: true } },
            { returnDocument: 'after' }
        );
        if (!item) return res.status(404).json({ message: 'Notification not found' });
        res.json(item);
    } catch (error) {
        res.status(400).json({ message: 'Invalid notification id' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const item = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
        if (!item) return res.status(404).json({ message: 'Notification not found' });
        res.json({ message: 'Notification removed' });
    } catch (error) {
        res.status(400).json({ message: 'Invalid notification id' });
    }
});

module.exports = router;
