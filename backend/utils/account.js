const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const { notifyRoles } = require('./notify');

class AccountError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.status = status;
    }
}

/**
 * Permanently removes an account and the records that only make sense while
 * the account exists. Completed workshop history is preserved for reporting.
 */
async function deleteOwnAccount(user) {
    const userId = user._id;

    if (user.role === 'Admin') {
        const remainingAdmins = await User.countDocuments({ role: 'Admin', status: 'Active', _id: { $ne: userId } });
        if (remainingAdmins === 0) {
            throw new AccountError('The last active administrator account cannot be deleted. Promote another admin first.', 409);
        }
    }

    if (user.role === 'Customer') {
        const bookingIds = await Booking.find({ customer: userId }).distinct('_id');
        await Promise.all([
            Payment.deleteMany({ booking: { $in: bookingIds } }),
            Review.deleteMany({ $or: [{ customer: userId }, { booking: { $in: bookingIds } }] }),
            Notification.deleteMany({ user: userId })
        ]);
        await Booking.deleteMany({ customer: userId });
    } else if (user.role === 'Mechanic') {
        // Release every unfinished job (including pending requests) so ops can reassign it.
        const openJobs = await Booking.find({
            mechanic: userId,
            status: { $in: ['Pending', 'Confirmed', 'In Progress'] }
        }).select('notes');
        const activeJobs = openJobs.length;
        const systemNote = '[System] Mechanic account removed — reassignment required.';
        for (const job of openJobs) {
            // notes is a plain string, so append manually (keeps existing notes and the 1,200-char limit).
            const existing = (job.notes || '').trim();
            const combined = existing ? `${existing}\n${systemNote}` : systemNote;
            await Booking.updateOne(
                { _id: job._id },
                { $set: { mechanic: null, notes: combined.slice(-1200) } }
            );
        }
        await Notification.deleteMany({ user: userId });
        if (activeJobs > 0) {
            await notifyRoles(['Admin', 'Manager'], {
                type: 'job',
                title: 'Mechanic account removed',
                message: `${user.fullName} was removed from the team. ${activeJobs} open job${activeJobs === 1 ? '' : 's'} need${activeJobs === 1 ? 's' : ''} reassignment.`,
                link: 'bookings'
            });
        }
    } else {
        await Notification.deleteMany({ user: userId });
    }

    await User.findByIdAndDelete(userId);
}

module.exports = { deleteOwnAccount, AccountError };
