const express = require('express');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const { protect, allow, opsOnly } = require('../middleware/auth');
const { notify, notifyRoles } = require('../utils/notify');
const router = express.Router();

// Public: show customer reviews, optionally filtered by service.
router.get('/', async (req, res) => {
    try {
        const filter = req.query.serviceId ? { service: req.query.serviceId } : {};
        const rows = await Review.find(filter)
            .populate('customer', 'fullName')
            .populate('service', 'name category')
            .sort({ createdAt: -1 });
        res.json(rows);
    } catch (error) {
        res.status(400).json({ message: 'Could not load reviews' });
    }
});

// Customer: one review per completed booking.
router.post('/', protect, allow('Customer'), async (req, res) => {
    try {
        const rating = Number(req.body.rating);
        const comment = String(req.body.comment || '').trim();
        if (!Number.isInteger(rating) || rating < 1 || rating > 5)
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        if (comment.length > 1000) return res.status(400).json({ message: 'Review is too long' });

        const booking = await Booking.findOne({ _id: req.body.bookingId, customer: req.user.userId, status: 'Completed' })
            .populate('service', 'name');
        if (!booking) return res.status(404).json({ message: 'Only your completed bookings can be reviewed' });
        if (await Review.findOne({ booking: booking._id }))
            return res.status(409).json({ message: 'This booking already has a review' });

        const review = await Review.create({
            customer: req.user.userId,
            service: booking.service?._id || booking.service,
            booking: booking._id,
            rating,
            comment
        });
        await review.populate([{ path: 'customer', select: 'fullName' }, { path: 'service', select: 'name category' }]);

        await notify(req.user.userId, {
            type: 'review',
            title: 'Thanks for your feedback',
            message: `Your ${rating}-star review for ${booking.service?.name || 'your service'} has been published.`,
            link: 'reviews'
        });
        await notifyRoles(['Admin', 'Manager'], {
            type: 'review',
            title: `New ${rating}-star review`,
            message: `${req.user.fullName} reviewed ${booking.service?.name || 'a service'}.`,
            link: 'reviews'
        });

        res.status(201).json(review);
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'This booking already has a review' });
        res.status(400).json({ message: 'Could not submit review' });
    }
});

router.delete('/:id', protect, opsOnly, async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        res.json({ message: 'Review deleted' });
    } catch (error) {
        res.status(400).json({ message: 'Invalid review id' });
    }
});

module.exports = router;
