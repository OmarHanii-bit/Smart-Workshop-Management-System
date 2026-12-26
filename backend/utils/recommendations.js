const Service = require('../models/Service');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

const DAY = 24 * 60 * 60 * 1000;
const CARE_CATEGORIES = ['Detailing', 'Protection'];

// Balanced recommendation mix: core care, appearance care and personalization.
const GROUPS = [
    ['Maintenance', 'Diagnostics', 'Tires & Alignment'],
    ['Detailing', 'Protection'],
    ['Customization']
];

// Curated copy for the customization studio so each upgrade gets a specific, useful reason.
const CUSTOMIZATION_REASONS = {
    'spoilers-body-styling': {
        label: 'Sharper stance',
        reason: 'A colour-matched spoiler and body accents give your car a cleaner, sportier presence.'
    },
    'infotainment-screen-upgrade': {
        label: 'Cabin tech upgrade',
        reason: 'Add wireless CarPlay, Android Auto and reversing-camera support on a factory-fit touchscreen.'
    },
    'ambient-lighting-kit': {
        label: 'Cabin mood upgrade',
        reason: 'App-controlled ambient lighting with hidden wiring gives every night drive a premium feel.'
    },
    'color-swap-wrap': {
        label: 'New look, no repaint',
        reason: 'Premium vinyl lets you swap colour while protecting your original paint.'
    },
    'led-headlight-upgrade': {
        label: 'See further',
        reason: 'A projector-aligned LED conversion for brighter, whiter and safer night driving.'
    },
    'window-tint-film': {
        label: 'Cooler cabin, more privacy',
        reason: 'Heat-rejecting film cuts glare and UV while giving your car a sleek, private finish.'
    }
};

function customizationReason(service) {
    if (service.slug && CUSTOMIZATION_REASONS[service.slug]) return CUSTOMIZATION_REASONS[service.slug];
    const name = String(service.name || '').toLowerCase();
    const match = [
        [/spoiler|body|styling|\blip\b/, 'spoilers-body-styling'],
        [/screen|carplay|android auto|infotainment/, 'infotainment-screen-upgrade'],
        [/ambient|lighting/, 'ambient-lighting-kit'],
        [/colou?r|wrap/, 'color-swap-wrap'],
        [/\bled\b|headlight/, 'led-headlight-upgrade'],
        [/window|tint|film/, 'window-tint-film']
    ].find(([pattern]) => pattern.test(name));
    return match ? CUSTOMIZATION_REASONS[match[1]] : {
        label: 'Make it yours',
        reason: 'A styling or tech upgrade fitted by our customization specialists to make your car stand out.'
    };
}

function reasonFor(service, stats, userHistory, now) {
    const past = userHistory.filter(item =>
        String(item.service?._id || item.service) === String(service._id) &&
        ['Completed', 'Confirmed', 'Pending', 'In Progress'].includes(item.status)
    );
    const lastDate = past.length
        ? new Date(Math.max(...past.map(item => new Date(item.appointmentDate).getTime())))
        : null;
    const daysSince = lastDate ? Math.floor((now - lastDate) / DAY) : null;
    const rated = stats.avg >= 4.5 && stats.count > 0;

    if (service.category === 'Maintenance' && (!lastDate || daysSince >= 90)) {
        return {
            label: daysSince === null ? 'Preventive care' : 'Service due',
            reason: daysSince === null
                ? 'A smart first step to keep your vehicle reliable and safe.'
                : `It has been ${daysSince} days since your last maintenance visit.`
        };
    }
    if (service.category === 'Customization') {
        if (past.length && daysSince !== null && daysSince <= 30) {
            return {
                label: 'Recently upgraded',
                reason: 'You recently booked this upgrade — try another customization to complete the look.'
            };
        }
        return customizationReason(service);
    }
    if (CARE_CATEGORIES.includes(service.category) && !past.length) {
        return {
            label: service.category === 'Protection' ? 'Protect your finish' : 'Elevate your finish',
            reason: service.category === 'Protection'
                ? 'Long-lasting gloss and protection, tailored to your paint.'
                : 'A high-impact reset for your cabin and exterior.'
        };
    }
    if (rated) {
        return {
            label: 'Top rated',
            reason: `Rated ${stats.avg.toFixed(1)}/5 by ${stats.count} verified customer${stats.count === 1 ? '' : 's'}.`
        };
    }
    if (stats.bookings >= 2) {
        return { label: 'Most booked', reason: 'One of the most requested services at our workshop.' };
    }
    if (past.length && daysSince !== null && daysSince <= 30) {
        return { label: 'Recently serviced', reason: 'You recently booked this service — explore a complementary upgrade.' };
    }
    if (service.category === 'Diagnostics') {
        return { label: 'Know before you repair', reason: 'A clear, technician-reviewed health report for your vehicle.' };
    }
    return { label: 'Smart pick', reason: 'A balanced pick based on quality, demand and your service history.' };
}

async function buildRecommendations(userId, limit = 3) {
    const now = Date.now();
    const [services, reviewStats, bookingCounts, userHistory] = await Promise.all([
        Service.find({ isAvailable: true }).lean(),
        Review.aggregate([
            { $group: { _id: '$service', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
        ]),
        Booking.aggregate([
            { $match: { status: { $ne: 'Cancelled' } } },
            { $group: { _id: '$service', count: { $sum: 1 } } }
        ]),
        userId ? Booking.find({ customer: userId, status: { $ne: 'Cancelled' } })
            .select('service status appointmentDate')
            .sort({ appointmentDate: -1 })
            .lean() : []
    ]);

    if (!services.length) return [];

    const ratingMap = new Map(reviewStats.map(row => [String(row._id), { avg: row.avg || 0, count: row.count || 0 }]));
    const countMap = new Map(bookingCounts.map(row => [String(row._id), row.count || 0]));
    const maxCount = Math.max(1, ...bookingCounts.map(row => row.count || 0));
    const categoriesTried = new Set(
        userHistory.map(item => services.find(service => String(service._id) === String(item.service?._id || item.service))?.category).filter(Boolean)
    );
    const activeServiceIds = new Set(userHistory.map(item => String(item.service?._id || item.service)));

    const scored = services.map(service => {
        const id = String(service._id);
        const stats = {
            avg: ratingMap.get(id)?.avg || 0,
            count: ratingMap.get(id)?.count || 0,
            bookings: countMap.get(id) || 0
        };
        const history = userHistory.filter(item => String(item.service?._id || item.service) === id);
        const lastDate = history.length
            ? Math.max(...history.map(item => new Date(item.appointmentDate).getTime()))
            : null;
        const daysSince = lastDate ? Math.floor((now - lastDate) / DAY) : null;

        let score = 20;
        score += stats.avg * 7;                       // quality signal (up to 35)
        score += (stats.bookings / maxCount) * 18;   // popularity signal (up to 18)

        if (!userHistory.length) {
            // Cold-start: surface quality and a varied mix of categories.
            score += service.category === 'Maintenance' ? 8 : service.category === 'Customization' ? 6 : 4;
        } else {
            if (!categoriesTried.has(service.category)) score += 20;
            if (!activeServiceIds.has(id)) score += 9;
            if (service.category === 'Maintenance' && (!lastDate || daysSince >= 90)) score += 22;
            if ([...CARE_CATEGORIES, 'Customization'].includes(service.category) && !history.length) score += 12;
            if (daysSince !== null && daysSince <= 21) score -= 30;
            if (daysSince !== null && daysSince <= 60) score -= 12;
            const hasPending = history.some(item => ['Pending', 'Confirmed', 'In Progress'].includes(item.status));
            if (hasPending) score -= 18;
        }

        return { service, stats, score, ...reasonFor(service, stats, userHistory, now) };
    });

    scored.sort((a, b) => b.score - a.score || b.stats.avg - a.stats.avg);

    const picks = [];
    // First pass: best pick from each group so every customer sees core care,
    // appearance care and a customization idea (when those services are available).
    for (const group of GROUPS) {
        if (picks.length >= limit) break;
        const candidate = scored.find(item => !picks.includes(item) && group.includes(item.service.category));
        if (candidate) picks.push(candidate);
    }
    // Then prefer category variety among the highest-scoring remaining services.
    const usedCategories = new Set(picks.map(item => item.service.category));
    for (const item of scored) {
        if (picks.length >= limit) break;
        if (!picks.includes(item) && !usedCategories.has(item.service.category)) {
            picks.push(item);
            usedCategories.add(item.service.category);
        }
    }
    for (const item of scored) {
        if (picks.length >= limit) break;
        if (!picks.includes(item)) picks.push(item);
    }

    return picks.map(item => ({
        service: item.service,
        score: Math.round(item.score),
        label: item.label,
        reason: item.reason,
        rating: {
            average: Number(item.stats.avg.toFixed(1)),
            count: item.stats.count
        },
        bookings: item.stats.bookings
    }));
}

module.exports = { buildRecommendations };
