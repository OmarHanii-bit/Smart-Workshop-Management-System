const express = require('express');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Service = require('../models/Service');
const Review = require('../models/Review');
const { protect, opsOnly } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, opsOnly, async (req, res) => {
    try {
        const [customers, bookings, pendingBookings, activeJobs, paidPayments, pendingPayments,
            serviceCount, mechanics, statusCounts, topServices, paymentMethods, monthlyRevenue, reviewStats] = await Promise.all([
            User.countDocuments({ role: 'Customer' }),
            Booking.countDocuments(),
            Booking.countDocuments({ status: 'Pending' }),
            Booking.countDocuments({ status: { $in: ['Confirmed', 'In Progress'] } }),
            Payment.find({ paymentStatus: 'Paid' }).select('amount'),
            Payment.countDocuments({ paymentStatus: 'Pending' }),
            Service.countDocuments(),
            User.countDocuments({ role: 'Mechanic', status: 'Active' }),
            Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Booking.aggregate([
                { $match: { status: { $ne: 'Cancelled' } } },
                { $group: { _id: '$service', count: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
                { $sort: { count: -1 } }, { $limit: 5 },
                { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
                { $unwind: { path: '$service', preserveNullAndEmptyArrays: true } },
                { $project: { name: '$service.name', count: 1, revenue: 1 } }
            ]),
            Payment.aggregate([{ $group: { _id: '$paymentMethod', count: { $sum: 1 }, amount: { $sum: '$amount' } } }]),
            Payment.aggregate([
                { $match: { paymentStatus: 'Paid' } },
                { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$amount' } } },
                { $sort: { '_id.year': -1, '_id.month': -1 } }, { $limit: 12 }
            ]),
            Review.aggregate([{ $group: { _id: null, count: { $sum: 1 }, average: { $avg: '$rating' } } }])
        ]);
        const revenue = paidPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
        res.json({
            customers, bookings, pendingBookings, activeJobs, revenue, pendingPayments,
            serviceCount, mechanics,
            statusCounts: Object.fromEntries(statusCounts.map(item => [item._id, item.count])),
            topServices,
            paymentMethods,
            monthlyRevenue: monthlyRevenue.reverse().map(item => ({ year: item._id.year, month: item._id.month, revenue: item.revenue })),
            reviews: { count: reviewStats[0]?.count || 0, average: Number((reviewStats[0]?.average || 0).toFixed(1)) }
        });
    } catch (error) {
        console.error('Dashboard error:', error.message);
        res.status(500).json({ message: 'Could not load dashboard reports' });
    }
});

module.exports = router;
