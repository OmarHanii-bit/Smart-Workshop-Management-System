const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true,
        unique: true
    },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'InstaPay', 'Vodafone Cash'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed'],
        default: 'Pending'
    },
    transactionReference: { type: String, trim: true, maxlength: 120 }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
