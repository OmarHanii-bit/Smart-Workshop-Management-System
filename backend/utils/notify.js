const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Create a single in-app notification. Notification failures should never
 * break the main business operation, so errors are logged and swallowed.
 */
async function notify(userId, { type = 'system', title, message, link = '' }) {
    if (!userId || !title || !message) return null;
    try {
        return await Notification.create({ user: userId, type, title, message, link });
    } catch (error) {
        console.error('Notification error:', error.message);
        return null;
    }
}

/**
 * Notify every active user with one of the given roles. Used for operational
 * events such as new bookings or reviews that managers and admins should see.
 */
async function notifyRoles(roles, payload) {
    try {
        const recipients = await User.find({ role: { $in: roles }, status: 'Active' }).select('_id').lean();
        if (!recipients.length) return [];
        return await Notification.insertMany(recipients.map(recipient => ({
            user: recipient._id,
            type: payload.type || 'system',
            title: payload.title,
            message: payload.message,
            link: payload.link || ''
        })));
    } catch (error) {
        console.error('Role notification error:', error.message);
        return [];
    }
}

module.exports = { notify, notifyRoles };
