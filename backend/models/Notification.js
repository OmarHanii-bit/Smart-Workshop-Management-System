const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
        type: String,
        enum: ['booking', 'payment', 'review', 'job', 'account', 'system'],
        default: 'system'
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false, index: true },
    seedKey: { type: String, unique: true, sparse: true, select: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
