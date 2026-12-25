const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    role: {
        type: String,
        enum: ['Customer', 'Mechanic', 'Manager', 'Admin'],
        default: 'Customer'
    },
    status: { type: String, enum: ['Active', 'Blocked'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
