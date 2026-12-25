require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const path = require('path');
const connectDB = require('./db');

const app = express();
const projectRoot = path.join(__dirname, '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Lightweight baseline security headers for the static app and API.
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

app.get('/', (req, res) => res.sendFile(path.join(projectRoot, 'index.html')));
app.get('/style.css', (req, res) => res.sendFile(path.join(projectRoot, 'style.css')));
app.get('/app.js', (req, res) => res.sendFile(path.join(projectRoot, 'app.js')));
app.use('/images', express.static(path.join(projectRoot, 'images'), { maxAge: '7d' }));
app.use('/fonts', express.static(path.join(projectRoot, 'fonts'), { maxAge: '30d' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

app.get('/api/health', (req, res) => res.json({
    status: 'ok',
    message: 'Smart Workshop API is running',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
}));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
    console.error(err.message);
    if (res.headersSent) return next(err);
    res.status(500).json({ message: 'Unexpected server error' });
});

const PORT = Number(process.env.PORT) || 4000;
connectDB()
    .then(() => app.listen(PORT, () => console.log(`New Care Smart Workshop running at http://localhost:${PORT}`)))
    .catch(error => {
        console.error('Application startup failed:', error.message);
        process.exit(1);
    });
