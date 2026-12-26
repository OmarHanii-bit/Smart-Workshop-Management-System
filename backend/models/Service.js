const mongoose = require('mongoose');
const { CATEGORIES } = require('../utils/categories');

const serviceSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    category: {
        type: String,
        enum: CATEGORIES,
        default: 'Maintenance'
    },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    price: { type: Number, required: true, min: 0 },
    duration: { type: Number, required: true, min: 1 },
    isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
