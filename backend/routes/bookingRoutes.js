const express = require('express');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { protect, allow, opsOnly } = require('../middleware/auth');
const { notify, notifyRoles } = require('../utils/notify');
const router = express.Router();

router.use(protect);

const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];
const TRANSITIONS = {
    Pending: ['Confirmed', 'Cancelled'],
    Confirmed: ['In Progress', 'Completed', 'Cancelled'],
    'In Progress': ['Completed', 'Cancelled'],
    Completed: [],
    Cancelled: []
};

function minutesFromTime(value) {
    const [hours, minutes] = String(value).split(':').map(Number);
    return hours * 60 + minutes;
}

function prettyDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? '-'
        : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const populateBooking = query => query
    .populate('customer', 'fullName email phone')
    .populate('service', 'name price duration category')
    .populate('mechanic', 'fullName email phone');

router.get('/', async (req, res) => {
    try {
        const role = req.user.role;
        let filter = {};
        if (role === 'Customer') filter = { customer: req.user.userId };
        else if (role === 'Mechanic') filter = { mechanic: req.user.userId };
        else if (!['Admin', 'Manager'].includes(role)) return res.status(403).json({ message: 'Access denied' });

        const rows = await populateBooking(Booking.find(filter)).sort({ appointmentDate: -1, appointmentTime: -1 });
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Could not load bookings' });
    }
});

// Return occupied times for the selected date. The POST endpoint validates again.
router.get('/availability', async (req, res) => {
    try {
        const { date } = req.query;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')))
            return res.status(400).json({ message: 'Choose a valid date' });
        const day = new Date(`${date}T00:00:00.000Z`);
        const rows = await Booking.find({ appointmentDate: day, status: { $in: ['Pending', 'Confirmed', 'In Progress'] } })
            .populate('service', 'duration')
            .select('appointmentTime service');
        res.json(rows.map(row => ({ time: row.appointmentTime, duration: row.service?.duration || 0 })));
    } catch (error) {
        res.status(500).json({ message: 'Could not load availability' });
    }
});

router.post('/', allow('Customer'), async (req, res) => {
    let createdBooking;
    try {
        const { serviceId, date, time, paymentMethod } = req.body;
        const methods = ['Cash', 'InstaPay', 'Vodafone Cash'];
        if (!methods.includes(paymentMethod)) return res.status(400).json({ message: 'Choose a valid payment method' });
        if (!serviceId || !/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time || '')))
            return res.status(400).json({ message: 'Choose a valid appointment date and time' });
        const appointmentDate = new Date(`${date}T00:00:00.000Z`);
        const selectedDateTime = new Date(`${date}T${time}:00`);
        if (Number.isNaN(selectedDateTime.getTime()) || selectedDateTime <= new Date())
            return res.status(400).json({ message: 'Choose a future appointment' });
        const service = await Service.findById(serviceId);
        if (!service || !service.isAvailable) return res.status(404).json({ message: 'Service is not available' });

        const requestedStart = minutesFromTime(time);
        const requestedEnd = requestedStart + service.duration;
        // Opening hours: Saturday–Thursday 9:00 AM–8:00 PM, Friday 1:00–8:00 PM.
        // The whole service must finish by closing time.
        const opensAt = appointmentDate.getUTCDay() === 5 ? 13 * 60 : 9 * 60;
        if (requestedStart < opensAt || requestedEnd > 20 * 60) {
            return res.status(400).json({
                message: 'Choose a time that fits opening hours and finishes by 8:00 PM (Sat–Thu 9:00 AM–8:00 PM, Fri 1:00–8:00 PM)'
            });
        }
        const existing = await Booking.find({ appointmentDate, status: { $in: ['Pending', 'Confirmed', 'In Progress'] } })
            .populate('service', 'duration')
            .select('appointmentTime service');
        const conflict = existing.some(item => {
            const start = minutesFromTime(item.appointmentTime);
            const end = start + (item.service?.duration || 0);
            return requestedStart < end && start < requestedEnd;
        });
        if (conflict) return res.status(409).json({ message: 'This time is already booked. Please choose another time.' });

        createdBooking = await Booking.create({
            customer: req.user.userId,
            service: service._id,
            appointmentDate,
            appointmentTime: time,
            totalPrice: service.price,
            status: 'Pending'
        });
        try {
            await Payment.create({ booking: createdBooking._id, amount: service.price, paymentMethod, paymentStatus: 'Pending' });
        } catch (paymentError) {
            await Booking.findByIdAndDelete(createdBooking._id);
            createdBooking = null;
            throw paymentError;
        }
        await createdBooking.populate([
            { path: 'customer', select: 'fullName email phone' },
            { path: 'service', select: 'name price duration category' }
        ]);

        await notify(req.user.userId, {
            type: 'booking',
            title: 'Booking request received',
            message: `${service.name} on ${prettyDate(appointmentDate)} at ${time}. Our team will confirm it shortly.`,
            link: 'bookings'
        });
        await notifyRoles(['Admin', 'Manager'], {
            type: 'booking',
            title: 'New booking awaiting confirmation',
            message: `${req.user.fullName} requested ${service.name} on ${prettyDate(appointmentDate)} at ${time}.`,
            link: 'bookings'
        });

        res.status(201).json({ message: 'Booking submitted and waiting for confirmation', booking: createdBooking });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'This time was just booked. Please choose another time.' });
        console.error('Create booking:', error.message);
        res.status(500).json({ message: 'Could not create booking' });
    }
});

router.patch('/:id/cancel', async (req, res) => {
    try {
        const role = req.user.role;
        if (!['Customer', 'Admin', 'Manager'].includes(role))
            return res.status(403).json({ message: 'You cannot cancel this booking' });

        const filter = role === 'Customer' ? { _id: req.params.id, customer: req.user.userId } : { _id: req.params.id };
        const booking = await Booking.findOne(filter);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (!['Pending', 'Confirmed'].includes(booking.status))
            return res.status(400).json({ message: 'This booking can no longer be cancelled' });

        booking.status = 'Cancelled';
        booking.slotActive = false;
        await booking.save();
        await Payment.updateOne({ booking: booking._id, paymentStatus: 'Pending' }, { $set: { paymentStatus: 'Failed' } });
        await booking.populate([
            { path: 'service', select: 'name' },
            { path: 'mechanic', select: 'fullName' }
        ]);

        const dateLabel = prettyDate(booking.appointmentDate);
        if (role === 'Customer') {
            await notifyRoles(['Admin', 'Manager'], {
                type: 'booking',
                title: 'Booking cancelled by customer',
                message: `${req.user.fullName} cancelled ${booking.service?.name || 'a booking'} on ${dateLabel} at ${booking.appointmentTime}.`,
                link: 'bookings'
            });
            await notify(req.user.userId, {
                type: 'booking',
                title: 'Booking cancelled',
                message: `${booking.service?.name || 'Your booking'} on ${dateLabel} has been cancelled. Any pending payment was voided.`,
                link: 'bookings'
            });
        } else {
            await notify(booking.customer, {
                type: 'booking',
                title: 'Booking cancelled by the workshop',
                message: `${booking.service?.name || 'Your booking'} on ${dateLabel} at ${booking.appointmentTime} was cancelled. Please contact us or rebook a new slot.`,
                link: 'bookings'
            });
        }
        if (booking.mechanic) {
            await notify(booking.mechanic._id, {
                type: 'job',
                title: 'Job removed from your queue',
                message: `${booking.service?.name || 'A job'} on ${dateLabel} at ${booking.appointmentTime} was cancelled.`,
                link: 'jobs'
            });
        }
        res.json({ message: 'Booking cancelled', booking });
    } catch (error) {
        res.status(400).json({ message: 'Invalid booking id' });
    }
});

router.patch('/:id/assign', opsOnly, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('service', 'name').populate('customer', 'fullName');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (['Cancelled', 'Completed'].includes(booking.status))
            return res.status(400).json({ message: 'Completed or cancelled bookings cannot be reassigned' });

        const mechanicId = req.body.mechanicId || null;
        let mechanic = null;
        if (mechanicId) {
            mechanic = await User.findOne({ _id: mechanicId, role: 'Mechanic', status: 'Active' });
            if (!mechanic) return res.status(400).json({ message: 'Choose an active mechanic' });
        }

        booking.mechanic = mechanic ? mechanic._id : null;
        await booking.save();
        await booking.populate([
            { path: 'customer', select: 'fullName email phone' },
            { path: 'service', select: 'name price duration category' },
            { path: 'mechanic', select: 'fullName email phone' }
        ]);

        const dateLabel = prettyDate(booking.appointmentDate);
        if (mechanic) {
            await notify(mechanic._id, {
                type: 'job',
                title: 'New job assigned to you',
                message: `${booking.service?.name || 'Service'} for ${booking.customer?.fullName || 'a customer'} on ${dateLabel} at ${booking.appointmentTime}.`,
                link: 'jobs'
            });
            await notify(booking.customer._id, {
                type: 'booking',
                title: 'Mechanic assigned',
                message: `${mechanic.fullName} has been assigned to your ${booking.service?.name || 'service'} on ${dateLabel}.`,
                link: 'bookings'
            });
        }
        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: 'Invalid booking or mechanic id' });
    }
});

router.patch('/:id/status', allow('Admin', 'Manager', 'Mechanic'), async (req, res) => {
    try {
        const nextStatus = req.body.status;
        if (!STATUSES.includes(nextStatus)) return res.status(400).json({ message: 'Invalid booking status' });

        const booking = await Booking.findById(req.params.id).select('+slotActive')
            .populate('service', 'name')
            .populate('customer', 'fullName')
            .populate('mechanic', 'fullName');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (req.user.role === 'Mechanic') {
            if (!booking.mechanic || String(booking.mechanic._id) !== String(req.user.userId)) {
                return res.status(403).json({ message: 'This job is not assigned to you' });
            }
            const allowedForMechanic =
                (booking.status === 'Confirmed' && nextStatus === 'In Progress') ||
                (booking.status === 'In Progress' && nextStatus === 'Completed');
            if (!allowedForMechanic) {
                return res.status(400).json({ message: 'Mechanics can start confirmed jobs or mark in-progress jobs as completed' });
            }
        }

        if (booking.status === nextStatus)
            return res.status(400).json({ message: `This booking is already ${nextStatus}` });
        if (!TRANSITIONS[booking.status]?.includes(nextStatus)) {
            return res.status(400).json({ message: `A ${booking.status} booking cannot be moved to ${nextStatus}` });
        }

        booking.status = nextStatus;
        if (['Cancelled', 'Completed'].includes(nextStatus)) booking.slotActive = false;
        await booking.save();

        if (nextStatus === 'Cancelled') {
            await Payment.updateOne({ booking: booking._id, paymentStatus: 'Pending' }, { $set: { paymentStatus: 'Failed' } });
        }

        const serviceName = booking.service?.name || 'your service';
        const messageByStatus = {
            Confirmed: `Your ${serviceName} booking on ${prettyDate(booking.appointmentDate)} at ${booking.appointmentTime} is confirmed.`,
            'In Progress': `Work has started on your ${serviceName}. ${booking.mechanic?.fullName || 'Our technician'} is on the job.`,
            Completed: `Your ${serviceName} is complete. Thank you for choosing New Care — we would love your feedback.`,
            Cancelled: `Your ${serviceName} booking on ${prettyDate(booking.appointmentDate)} was cancelled by the workshop.`,
            Pending: `Your ${serviceName} booking has been moved back to pending review.`
        };

        await notify(booking.customer._id, {
            type: 'booking',
            title: `Booking ${nextStatus.toLowerCase()}`,
            message: messageByStatus[nextStatus],
            link: nextStatus === 'Completed' ? 'reviews' : 'bookings'
        });

        if (nextStatus === 'Completed' && req.user.role === 'Mechanic') {
            await notifyRoles(['Admin', 'Manager'], {
                type: 'job',
                title: 'Job marked complete',
                message: `${req.user.fullName} completed ${serviceName} for ${booking.customer?.fullName || 'a customer'}.`,
                link: 'bookings'
            });
        }
        if (booking.mechanic && String(booking.mechanic._id) !== String(req.user.userId) && ['Cancelled', 'Confirmed'].includes(nextStatus)) {
            await notify(booking.mechanic._id, {
                type: 'job',
                title: nextStatus === 'Cancelled' ? 'Assigned job cancelled' : 'Assigned job confirmed',
                message: `${serviceName} for ${booking.customer?.fullName || 'a customer'} on ${prettyDate(booking.appointmentDate)} is now ${nextStatus.toLowerCase()}.`,
                link: 'jobs'
            });
        }

        const response = await populateBooking(Booking.findById(booking._id));
        res.json(response);
    } catch (error) {
        res.status(400).json({ message: 'Invalid booking id' });
    }
});

router.patch('/:id/notes', allow('Admin', 'Manager', 'Mechanic'), async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (req.user.role === 'Mechanic' && String(booking.mechanic) !== String(req.user.userId)) {
            return res.status(403).json({ message: 'Only the assigned mechanic can update job notes' });
        }
        const notes = String(req.body.notes || '').trim();
        if (notes.length > 1200) return res.status(400).json({ message: 'Work notes must be 1200 characters or fewer' });
        booking.notes = notes;
        await booking.save();
        const response = await populateBooking(Booking.findById(booking._id));
        res.json(response);
    } catch (error) {
        res.status(400).json({ message: 'Invalid booking id' });
    }
});

module.exports = router;
