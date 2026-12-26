const express = require('express');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { protect, allow, opsOnly } = require('../middleware/auth');
const { notify } = require('../utils/notify');
const router = express.Router();

router.use(protect);

router.get('/', allow('Customer', 'Admin', 'Manager'), async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === 'Customer') {
            const ownBookings = await Booking.find({ customer: req.user.userId }).distinct('_id');
            filter = { booking: { $in: ownBookings } };
        }
        const rows = await Payment.find(filter)
            .populate({
                path: 'booking',
                populate: [
                    { path: 'customer', select: 'fullName email' },
                    { path: 'service', select: 'name category' }
                ]
            })
            .sort({ createdAt: -1 });
        res.json(rows);
    } catch (e) {
        res.status(500).json({ message: 'Could not load payments' });
    }
});

router.patch('/:id/status', opsOnly, async (req, res) => {
    try {
        if (!['Pending', 'Paid', 'Failed'].includes(req.body.paymentStatus))
            return res.status(400).json({ message: 'Invalid payment status' });
        const payment = await Payment.findByIdAndUpdate(
            req.params.id,
            { paymentStatus: req.body.paymentStatus },
            { returnDocument: 'after', runValidators: true }
        ).populate({ path: 'booking', populate: [{ path: 'customer', select: 'fullName' }, { path: 'service', select: 'name' }] });
        if (!payment) return res.status(404).json({ message: 'Payment not found' });

        const customerId = payment.booking?.customer?._id || payment.booking?.customer;
        if (customerId) {
            const serviceName = payment.booking?.service?.name || 'your booking';
            const amount = `EGP ${Number(payment.amount || 0).toLocaleString('en-US')}`;
            const statusCopy = {
                Paid: `Payment of ${amount} for ${serviceName} has been confirmed. Thank you!`,
                Failed: `Payment of ${amount} for ${serviceName} was marked as failed or void. Please contact the workshop if you already transferred the amount.`,
                Pending: `Payment of ${amount} for ${serviceName} is pending verification.`
            };
            await notify(customerId, {
                type: 'payment',
                title: `Payment ${req.body.paymentStatus.toLowerCase()}`,
                message: statusCopy[req.body.paymentStatus],
                link: 'payments'
            });
        }
        res.json(payment);
    } catch (e) {
        res.status(400).json({ message: 'Invalid payment id' });
    }
});

module.exports = router;
