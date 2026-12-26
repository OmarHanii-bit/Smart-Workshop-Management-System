require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Service = require('./models/Service');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Review = require('./models/Review');
const Notification = require('./models/Notification');

const DAY = 24 * 60 * 60 * 1000;

function dateOffset(days) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() + days);
    return date;
}

function shortDate(value) {
    return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const accounts = [
    { fullName: 'Omar Hani', email: 'admin@smartworkshop.test', password: 'Admin123!', phone: '+20 100 111 2233', role: 'Admin' },
    { fullName: 'Nour Hassan', email: 'manager@smartworkshop.test', password: 'Manager123!', phone: '+20 100 222 3344', role: 'Manager' },
    { fullName: 'Karim Mostafa', email: 'mechanic@smartworkshop.test', password: 'Mechanic123!', phone: '+20 100 333 4455', role: 'Mechanic' },
    { fullName: 'Youssef Tarek', email: 'youssef@smartworkshop.test', password: 'Mechanic123!', phone: '+20 100 444 5566', role: 'Mechanic' },
    { fullName: 'Omar Khaled', email: 'customer@smartworkshop.test', password: 'Customer123!', phone: '+20 111 555 6677', role: 'Customer' },
    { fullName: 'Salma Nabil', email: 'salma@smartworkshop.test', password: 'Customer123!', phone: '+20 111 666 7788', role: 'Customer' },
    { fullName: 'Ahmed Fathy', email: 'ahmed@smartworkshop.test', password: 'Customer123!', phone: '+20 112 777 8899', role: 'Customer' },
    { fullName: 'Laila Samir', email: 'laila@smartworkshop.test', password: 'Customer123!', phone: '+20 112 888 9900', role: 'Customer' }
];

// Service records from earlier versions (matched by price + duration) are migrated to English.
const legacyServices = [
    {
        price: 450, duration: 30,
        service: {
            name: 'Engine Oil & Filter Change', slug: 'engine-oil-filter-change', category: 'Maintenance',
            description: 'Premium synthetic oil change with filter replacement, fluid top-up and a 20-point safety check.',
            price: 450, duration: 30, isAvailable: true
        }
    },
    {
        price: 300, duration: 45,
        service: {
            name: 'Brake Inspection & Service', slug: 'brake-inspection-service', category: 'Maintenance',
            description: 'Full brake system check covering pads, discs, fluid and calipers, with a clear repair report.',
            price: 300, duration: 45, isAvailable: true
        }
    },
    {
        price: 600, duration: 60,
        service: {
            name: 'Full Vehicle Diagnostic', slug: 'full-vehicle-diagnostic', category: 'Diagnostics',
            description: 'Computer-assisted 40-point inspection with a technician-reviewed health report and repair priorities.',
            price: 600, duration: 60, isAvailable: true
        }
    }
];

const serviceCatalog = [
    ...legacyServices.map(item => item.service),
    {
        name: 'Premium Interior Detailing', slug: 'premium-interior-detailing', category: 'Detailing',
        description: 'Deep cabin cleaning, leather care, steam sanitisation and streak-free glass for a showroom feel.',
        price: 1200, duration: 120, isAvailable: true
    },
    {
        name: 'Ceramic Coating', slug: 'ceramic-coating', category: 'Protection',
        description: 'Multi-stage paint preparation and a hydrophobic ceramic layer for lasting gloss and protection.',
        price: 3500, duration: 240, isAvailable: true
    },
    {
        name: 'Paint Correction & Polish', slug: 'paint-correction-polish', category: 'Detailing',
        description: 'Machine polishing that removes swirl marks and light scratches to restore depth and clarity.',
        price: 2200, duration: 180, isAvailable: true
    },
    {
        name: 'Tire Rotation & Alignment', slug: 'tire-rotation-alignment', category: 'Tires & Alignment',
        description: 'Four-wheel alignment and tire rotation for even wear, stable handling and a quieter ride.',
        price: 700, duration: 60, isAvailable: true
    },
    {
        name: 'AC Performance Service', slug: 'ac-performance-service', category: 'Maintenance',
        description: 'Refrigerant check, cabin filter replacement and full airflow performance tuning.',
        price: 850, duration: 60, isAvailable: true
    },
    {
        name: 'Battery & Electrical Check', slug: 'battery-electrical-check', category: 'Diagnostics',
        description: 'Battery health test, charging system check and diagnostics for lights, sensors and electronics.',
        price: 300, duration: 30, isAvailable: true
    },
    // Customization studio — styling, cabin tech, lighting and protection upgrades.
    {
        name: 'Spoilers & Body Styling', slug: 'spoilers-body-styling', category: 'Customization',
        description: 'Sport spoilers, lips and body accents supplied, colour-matched and fitted for a clean, aggressive stance.',
        price: 4500, duration: 180, isAvailable: true
    },
    {
        name: 'Infotainment Screen Upgrade', slug: 'infotainment-screen-upgrade', category: 'Customization',
        description: 'Apple CarPlay and Android Auto touchscreen upgrades with reversing camera support, fitted and tested.',
        price: 6500, duration: 120, isAvailable: true
    },
    {
        name: 'Ambient Lighting Kit', slug: 'ambient-lighting-kit', category: 'Customization',
        description: 'Custom cabin ambient lighting with app-controlled colours, hidden wiring and a factory-style finish.',
        price: 2800, duration: 90, isAvailable: true
    },
    {
        name: 'Color Swap & Wrap', slug: 'color-swap-wrap', category: 'Customization',
        description: 'Full or partial colour-change wrap using premium vinyl, with panel preparation and a gloss or satin finish.',
        price: 12500, duration: 360, isAvailable: true
    },
    {
        name: 'LED Headlight Upgrade', slug: 'led-headlight-upgrade', category: 'Customization',
        description: 'High-output LED headlight conversion with projector alignment, beam check and canbus-ready fitting.',
        price: 3200, duration: 90, isAvailable: true
    },
    {
        name: 'Window Tint & Film', slug: 'window-tint-film', category: 'Customization',
        description: 'Premium heat-rejection window tint for privacy and UV protection, computer-cut and bubble-free.',
        price: 2400, duration: 120, isAvailable: true
    }
];

const completedHistory = [
    { key: 'hist-oil-omar', customer: 'customer@smartworkshop.test', service: 'engine-oil-filter-change', mechanic: 'mechanic@smartworkshop.test', daysAgo: 42, time: '10:00', method: 'Cash', notes: 'Synthetic 5W-30 installed. Filter replaced, tire pressures set to 34 PSI.', review: { rating: 5, comment: 'Quick, transparent and spotless. The oil change was finished in under 30 minutes.' } },
    { key: 'hist-detail-salma', customer: 'salma@smartworkshop.test', service: 'premium-interior-detailing', mechanic: 'youssef@smartworkshop.test', daysAgo: 27, time: '11:00', method: 'InstaPay', notes: 'Full interior steam clean, leather conditioned, carpets extracted.', review: { rating: 5, comment: 'My car feels brand new inside. The attention to detail is exceptional.' } },
    { key: 'hist-diag-ahmed', customer: 'ahmed@smartworkshop.test', service: 'full-vehicle-diagnostic', mechanic: 'mechanic@smartworkshop.test', daysAgo: 18, time: '09:30', method: 'Cash', notes: 'Found worn front lower control arm bushes. Rear brake pads at 40%.', review: { rating: 5, comment: 'They found the issue my previous garage missed and explained every repair priority clearly.' } },
    { key: 'hist-ceramic-salma', customer: 'salma@smartworkshop.test', service: 'ceramic-coating', mechanic: 'youssef@smartworkshop.test', daysAgo: 63, time: '09:00', method: 'InstaPay', notes: 'Two-stage polish completed before 9H ceramic application. Cured overnight.', review: { rating: 4, comment: 'Deep gloss and easy to clean. Worth the investment.' } },
    { key: 'hist-brakes-laila', customer: 'laila@smartworkshop.test', service: 'brake-inspection-service', mechanic: 'mechanic@smartworkshop.test', daysAgo: 12, time: '13:00', method: 'Cash', notes: 'Front pads replaced with OEM-spec compound. Brake fluid measured at 2.8% moisture.', review: { rating: 5, comment: 'Safe, fast and fairly priced. The brake report with photos was a great touch.' } },
    { key: 'hist-ac-omar', customer: 'customer@smartworkshop.test', service: 'ac-performance-service', mechanic: 'youssef@smartworkshop.test', daysAgo: 84, time: '12:00', method: 'InstaPay', notes: 'Refrigerant recharged to spec, cabin filter replaced, vents sanitised.', review: { rating: 4, comment: 'Cold air restored before summer. Smooth booking experience.' } },
    { key: 'hist-paint-ahmed', customer: 'ahmed@smartworkshop.test', service: 'paint-correction-polish', mechanic: 'mechanic@smartworkshop.test', daysAgo: 38, time: '10:30', method: 'Cash', notes: 'One-step correction with fine compound and gloss enhancer.', review: { rating: 5, comment: 'Swirl marks are gone and the paint looks deeper than the day I bought it.' } },
    { key: 'hist-tires-laila', customer: 'laila@smartworkshop.test', service: 'tire-rotation-alignment', mechanic: 'youssef@smartworkshop.test', daysAgo: 55, time: '14:00', method: 'Cash', notes: 'Rotated front to rear, four-wheel alignment calibrated.', review: { rating: 4, comment: 'Straight steering and a much quieter ride. Finished right on time.' } },
    { key: 'hist-oil-salma', customer: 'salma@smartworkshop.test', service: 'engine-oil-filter-change', mechanic: 'mechanic@smartworkshop.test', daysAgo: 110, time: '15:00', method: 'Cash', notes: 'Routine oil and filter service. No leaks detected.', review: { rating: 4, comment: 'Consistent, honest service. They showed me the old filter and checked everything.' } },
    { key: 'hist-battery-ahmed', customer: 'ahmed@smartworkshop.test', service: 'battery-electrical-check', mechanic: 'mechanic@smartworkshop.test', daysAgo: 90, time: '16:00', method: 'Cash', notes: 'Battery tested at 88% health. Terminals cleaned.', review: { rating: 5, comment: 'Battery tested, terminals cleaned and charging system checked in half an hour.' } },
    // Customization studio history so the new services carry verified ratings and demand.
    { key: 'hist-ambient-salma', customer: 'salma@smartworkshop.test', service: 'ambient-lighting-kit', mechanic: 'youssef@smartworkshop.test', daysAgo: 21, time: '11:00', method: 'InstaPay', notes: 'Fibre-optic ambient strips fitted to doors and footwells. App pairing and colour scenes tested.', review: { rating: 5, comment: 'The ambient lighting completely changes the cabin at night. Clean install with no visible wires.' } },
    { key: 'hist-led-ahmed', customer: 'ahmed@smartworkshop.test', service: 'led-headlight-upgrade', mechanic: 'mechanic@smartworkshop.test', daysAgo: 33, time: '13:00', method: 'Cash', notes: 'LED projectors fitted, beam pattern aligned and canbus modules checked.', review: { rating: 5, comment: 'Night driving feels so much safer now. Crisp white beam with no warnings on the dash.' } },
    { key: 'hist-wrap-laila', customer: 'laila@smartworkshop.test', service: 'color-swap-wrap', mechanic: 'youssef@smartworkshop.test', daysAgo: 48, time: '10:00', method: 'InstaPay', notes: 'Full satin wrap in glacier blue. Panels decontaminated and edges post-heated.', review: { rating: 4, comment: 'The satin colour swap looks stunning and the finish has held up beautifully.' } },
    // Deliberately left unreviewed so the demo customer can test the ratings flow.
    { key: 'hist-diag-omar', customer: 'customer@smartworkshop.test', service: 'full-vehicle-diagnostic', mechanic: 'mechanic@smartworkshop.test', daysAgo: 4, time: '09:00', method: 'Cash', notes: 'Health check completed. All major systems within specification.', review: null }
];

const upcomingBookings = [
    { key: 'up-ceramic-omar', customer: 'customer@smartworkshop.test', service: 'ceramic-coating', mechanic: 'mechanic@smartworkshop.test', daysFromNow: 2, time: '10:00', method: 'Cash', status: 'Confirmed', notes: 'Customer requested extra attention to the front bumper.' },
    { key: 'up-brakes-omar', customer: 'customer@smartworkshop.test', service: 'brake-inspection-service', mechanic: null, daysFromNow: 5, time: '14:00', method: 'InstaPay', status: 'Pending', notes: '' },
    { key: 'up-detail-salma', customer: 'salma@smartworkshop.test', service: 'premium-interior-detailing', mechanic: 'youssef@smartworkshop.test', daysFromNow: 3, time: '11:30', method: 'Cash', status: 'Confirmed', notes: 'Child seat anchors to be cleaned.' },
    { key: 'up-diag-ahmed', customer: 'ahmed@smartworkshop.test', service: 'full-vehicle-diagnostic', mechanic: null, daysFromNow: 1, time: '15:00', method: 'Vodafone Cash', status: 'Pending', notes: '' },
    { key: 'up-tint-laila', customer: 'laila@smartworkshop.test', service: 'window-tint-film', mechanic: 'youssef@smartworkshop.test', daysFromNow: 4, time: '14:00', method: 'Vodafone Cash', status: 'Confirmed', notes: 'Rear glass and side windows, 35% heat-rejection film requested.' }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB. Seeding New Care Smart Workshop...');

    // 1. Accounts
    for (const account of accounts) {
        const password = await bcrypt.hash(account.password, 10);
        await User.updateOne(
            { email: account.email },
            { $set: { fullName: account.fullName, email: account.email, password, phone: account.phone, role: account.role, status: 'Active' } },
            { upsert: true }
        );
    }
    const userByEmail = new Map((await User.find({ email: { $in: accounts.map(a => a.email) } })).map(user => [user.email, user]));

    // 2. Services (migrate non-Latin legacy service records first, then upsert English catalog)
    // Filter in JavaScript: MongoDB's PCRE2 engine rejects JavaScript `\u` escapes in regexes.
    const legacyDocs = (await Service.find({})).filter(doc => /[\u0600-\u06FF]/.test(doc.name || ''));
    for (const doc of legacyDocs) {
        const match = legacyServices.find(item => item.price === doc.price && item.duration === doc.duration) || legacyServices[0];
        await Service.updateOne({ _id: doc._id }, { $set: match.service });
    }
    for (const service of serviceCatalog) {
        await Service.updateOne({ slug: service.slug }, { $set: service }, { upsert: true });
    }
    const serviceBySlug = new Map((await Service.find({ slug: { $in: serviceCatalog.map(s => s.slug) } })).map(service => [service.slug, service]));

    // 3. Bookings, payments and reviews
    async function upsertHistory(item) {
        const customer = userByEmail.get(item.customer);
        const service = serviceBySlug.get(item.service);
        const mechanic = item.mechanic ? userByEmail.get(item.mechanic) : null;
        if (!customer || !service) return null;
        const appointmentDate = dateOffset(-item.daysAgo);
        const booking = await Booking.findOneAndUpdate(
            { seedKey: item.key },
            {
                $set: {
                    customer: customer._id,
                    service: service._id,
                    mechanic: mechanic ? mechanic._id : null,
                    appointmentDate,
                    appointmentTime: item.time,
                    totalPrice: service.price,
                    status: 'Completed',
                    notes: item.notes || '',
                    slotActive: false
                },
                $setOnInsert: { seedKey: item.key }
            },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        await Payment.findOneAndUpdate(
            { booking: booking._id },
            { $set: { amount: service.price, paymentMethod: item.method, paymentStatus: 'Paid' } },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        // Spread historical payments across months so revenue charts tell a realistic story.
        await Payment.collection.updateOne(
            { booking: booking._id },
            { $set: { createdAt: appointmentDate, updatedAt: appointmentDate } }
        );
        if (item.review) {
            await Review.findOneAndUpdate(
                { booking: booking._id },
                { $set: { customer: customer._id, service: service._id, rating: item.review.rating, comment: item.review.comment } },
                { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
            );
            await Review.collection.updateOne(
                { booking: booking._id },
                { $set: { createdAt: appointmentDate, updatedAt: appointmentDate } }
            );
        }
        return booking;
    }

    async function upsertUpcoming(item) {
        const customer = userByEmail.get(item.customer);
        const service = serviceBySlug.get(item.service);
        const mechanic = item.mechanic ? userByEmail.get(item.mechanic) : null;
        if (!customer || !service) return null;
        const appointmentDate = dateOffset(item.daysFromNow);
        const booking = await Booking.findOneAndUpdate(
            { seedKey: item.key },
            {
                $set: {
                    customer: customer._id,
                    service: service._id,
                    mechanic: mechanic ? mechanic._id : null,
                    appointmentDate,
                    appointmentTime: item.time,
                    totalPrice: service.price,
                    status: item.status,
                    notes: item.notes || '',
                    slotActive: true
                },
                $setOnInsert: { seedKey: item.key }
            },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        await Payment.findOneAndUpdate(
            { booking: booking._id },
            { $set: { amount: service.price, paymentMethod: item.method, paymentStatus: 'Pending' } },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        return booking;
    }

    for (const item of completedHistory) await upsertHistory(item);
    const upcoming = {};
    for (const item of upcomingBookings) {
        try {
            upcoming[item.key] = await upsertUpcoming(item);
        } catch (error) {
            console.warn(`Could not seed upcoming booking ${item.key}: ${error.message}`);
        }
    }

    // 4. Sample notifications (idempotent by seedKey)
    async function seedNotification(seedKey, email, payload) {
        const user = userByEmail.get(email);
        if (!user) return;
        await Notification.updateOne(
            { seedKey },
            { $setOnInsert: { seedKey, user: user._id, type: payload.type, title: payload.title, message: payload.message, link: payload.link, read: false } },
            { upsert: true }
        );
    }

    const ceramic = upcoming['up-ceramic-omar'];
    const brakes = upcoming['up-brakes-omar'];
    if (ceramic) {
        await seedNotification('seed-customer-booking-confirmed', 'customer@smartworkshop.test', {
            type: 'booking',
            title: 'Ceramic Coating confirmed',
            message: `Your Ceramic Coating is confirmed for ${shortDate(ceramic.appointmentDate)} at ${ceramic.appointmentTime} with Karim Mostafa.`,
            link: 'bookings'
        });
        await seedNotification('seed-mechanic-job-assigned', 'mechanic@smartworkshop.test', {
            type: 'job',
            title: 'New job assigned to you',
            message: `Ceramic Coating for Omar Khaled on ${shortDate(ceramic.appointmentDate)} at ${ceramic.appointmentTime}.`,
            link: 'jobs'
        });
        const manager = userByEmail.get('manager@smartworkshop.test');
        const admin = userByEmail.get('admin@smartworkshop.test');
        for (const [key, opsUser] of [['admin', admin], ['manager', manager]]) {
            if (opsUser) {
                await seedNotification(`seed-ops-pending-${key}`, opsUser.email, {
                    type: 'booking',
                    title: '2 bookings need confirmation',
                    message: 'Ahmed Fathy (Full Vehicle Diagnostic) and Omar Khaled (Brake Inspection & Service) are waiting for review.',
                    link: 'bookings'
                });
                await seedNotification(`seed-ops-review-${key}`, opsUser.email, {
                    type: 'review',
                    title: 'New 5-star review',
                    message: 'Laila Samir rated Brake Inspection & Service 5 stars: “Safe, fast and fairly priced.”',
                    link: 'reviews'
                });
            }
        }
    }
    if (brakes) {
        await seedNotification('seed-customer-payment-pending', 'customer@smartworkshop.test', {
            type: 'payment',
            title: 'InstaPay payment pending',
            message: `Your payment for Brake Inspection & Service on ${shortDate(brakes.appointmentDate)} is awaiting manual verification.`,
            link: 'payments'
        });
    }
    await seedNotification('seed-customer-recommendation', 'customer@smartworkshop.test', {
        type: 'system',
        title: 'A detail upgrade picked for you',
        message: 'Premium Interior Detailing is a smart complement to your upcoming ceramic coating. See your recommendations.',
        link: 'services'
    });
    await seedNotification('seed-mechanic2-job-assigned', 'youssef@smartworkshop.test', {
        type: 'job',
        title: 'New detailing job assigned',
        message: 'Premium Interior Detailing for Salma Nabil is confirmed. Check your queue for the appointment time.',
        link: 'jobs'
    });

    console.log('Seed completed successfully.');
    console.log('Demo accounts (role: email / password):');
    console.log('  Admin    : admin@smartworkshop.test / Admin123!');
    console.log('  Manager  : manager@smartworkshop.test / Manager123!');
    console.log('  Mechanic : mechanic@smartworkshop.test / Mechanic123!');
    console.log('  Customer : customer@smartworkshop.test / Customer123!');
    console.log(`Services: ${serviceCatalog.length} | Completed history: ${completedHistory.length} | Upcoming: ${upcomingBookings.length}`);
    await mongoose.disconnect();
}

seed().catch(async error => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
});
