const express = require('express');
const { protect, allow } = require('../middleware/auth');
const { buildRecommendations } = require('../utils/recommendations');
const router = express.Router();

router.get('/', protect, allow('Customer'), async (req, res) => {
    try {
        const items = await buildRecommendations(req.user.userId, 3);
        res.json({ items });
    } catch (error) {
        console.error('Recommendation error:', error.message);
        res.status(500).json({ message: 'Could not load recommendations' });
    }
});

module.exports = router;
