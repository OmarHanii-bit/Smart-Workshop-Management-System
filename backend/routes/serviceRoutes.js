const express = require('express');
const Service = require('../models/Service');
const { protect, opsOnly } = require('../middleware/auth');
const router = express.Router();

const CATEGORIES = ['Maintenance', 'Diagnostics', 'Detailing', 'Protection', 'Tires & Alignment'];

router.get('/', async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });
        res.json(services);
    } catch (e) {
        res.status(500).json({ message: 'Could not load services' });
    }
});

router.post('/', protect, opsOnly, async (req, res) => {
    try {
        const { name, description, price, duration, category } = req.body;
        if (!name?.trim() || !description?.trim() || !Number.isFinite(Number(price)) || Number(price) < 0 || !Number.isInteger(Number(duration)) || Number(duration) < 1)
            return res.status(400).json({ message: 'Enter valid service details' });
        if (category !== undefined && !CATEGORIES.includes(category))
            return res.status(400).json({ message: 'Choose a valid service category' });

        const service = await Service.create({
            name: name.trim(),
            slug: `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`,
            category: category || 'Maintenance',
            description: description.trim(),
            price: Number(price),
            duration: Number(duration)
        });
        res.status(201).json(service);
    } catch (e) {
        res.status(500).json({ message: 'Could not create service' });
    }
});

router.patch('/:id', protect, opsOnly, async (req, res) => {
    try {
        const allowed = {};
        for (const key of ['name', 'description']) {
            if (req.body[key] !== undefined) {
                if (typeof req.body[key] !== 'string' || !req.body[key].trim())
                    return res.status(400).json({ message: `${key} must be a non-empty string` });
                allowed[key] = req.body[key].trim();
            }
        }
        if (req.body.category !== undefined) {
            if (!CATEGORIES.includes(req.body.category))
                return res.status(400).json({ message: 'Choose a valid service category' });
            allowed.category = req.body.category;
        }
        if (req.body.price !== undefined) {
            if (req.body.price === '' || !Number.isFinite(Number(req.body.price)) || Number(req.body.price) < 0)
                return res.status(400).json({ message: 'Price must be a non-negative number' });
            allowed.price = Number(req.body.price);
        }
        if (req.body.duration !== undefined) {
            if (req.body.duration === '' || !Number.isInteger(Number(req.body.duration)) || Number(req.body.duration) < 1)
                return res.status(400).json({ message: 'Duration must be a positive integer' });
            allowed.duration = Number(req.body.duration);
        }
        if (req.body.isAvailable !== undefined) {
            if (typeof req.body.isAvailable !== 'boolean')
                return res.status(400).json({ message: 'isAvailable must be true or false' });
            allowed.isAvailable = req.body.isAvailable;
        }
        if (!Object.keys(allowed).length)
            return res.status(400).json({ message: 'No valid service fields provided' });

        const service = await Service.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true });
        if (!service) return res.status(404).json({ message: 'Service not found' });
        res.json(service);
    } catch (e) {
        res.status(400).json({ message: 'Invalid service data' });
    }
});

router.delete('/:id', protect, opsOnly, async (req, res) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);
        if (!service) return res.status(404).json({ message: 'Service not found' });
        res.json({ message: 'Service deleted' });
    } catch (e) {
        res.status(400).json({ message: 'Invalid service id' });
    }
});

module.exports = router;
