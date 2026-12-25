const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    appointmentDate: { type: Date, required: true },
    appointmentTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    notes: { type: String, trim: true, maxlength: 1200, default: '' },
    slotActive: { type: Boolean, default: true, select: false },
    seedKey: { type: String, unique: true, sparse: true, select: false }
}, { timestamps: true });

bookingSchema.index({ appointmentDate: 1, appointmentTime: 1 }, { unique: true, partialFilterExpression: { slotActive: true } });

module.exports = mongoose.model('Booking', bookingSchema);
