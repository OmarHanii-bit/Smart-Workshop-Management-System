/* =====================================================================
   NEW CARE — SMART WORKSHOP
   Full-stack frontend (vanilla JS) connected to Express + MongoDB + Gemini
   ===================================================================== */

'use strict';

const API_BASE = '/api';
const LOGO_SRC = 'images/logo.png';
const IMG = {
    hero: 'images/hero-car.jpg',
    detailing: 'images/detailing.jpg',
    mechanic: 'images/mechanic.jpg',
    workshop: 'images/workshop.jpg',
    brandBackdrop: 'images/background.jpg'
};

const ROLE_META = {
    Customer: { label: 'Customer', icon: 'user', tagline: 'Book, track & review', demo: { email: 'customer@smartworkshop.test', password: 'Customer123!' } },
    Mechanic: { label: 'Mechanic', icon: 'wrench', tagline: 'Assigned jobs & bay updates', demo: { email: 'mechanic@smartworkshop.test', password: 'Mechanic123!' } },
    Manager: { label: 'Manager', icon: 'clipboard', tagline: 'Operations & team flow', demo: { email: 'manager@smartworkshop.test', password: 'Manager123!' } },
    Admin: { label: 'Admin', icon: 'shield-check', tagline: 'Full workspace control', demo: { email: 'admin@smartworkshop.test', password: 'Admin123!' } }
};

const NAV = {
    Customer: [
        ['home', 'Home', 'home'],
        ['services', 'Services', 'wrench'],
        ['bookings', 'My bookings', 'calendar'],
        ['payments', 'Payments', 'receipt'],
        ['reviews', 'Ratings', 'star'],
        ['notifications', 'Notifications', 'bell'],
        ['account', 'Account', 'user']
    ],
    Mechanic: [
        ['jobs', 'My jobs', 'clipboard'],
        ['services', 'Service catalog', 'wrench'],
        ['reviews', 'Ratings', 'star'],
        ['notifications', 'Notifications', 'bell'],
        ['account', 'Account', 'user']
    ],
    Manager: [
        ['overview', 'Overview', 'chart'],
        ['bookings', 'Bookings', 'calendar'],
        ['payments', 'Payments', 'receipt'],
        ['services', 'Services', 'wrench'],
        ['reviews', 'Ratings', 'star'],
        ['notifications', 'Notifications', 'bell'],
        ['account', 'Account', 'user']
    ],
    Admin: [
        ['overview', 'Overview', 'chart'],
        ['bookings', 'Bookings', 'calendar'],
        ['payments', 'Payments', 'receipt'],
        ['services', 'Services', 'wrench'],
        ['reviews', 'Ratings', 'star'],
        ['team', 'Team & access', 'users'],
        ['notifications', 'Notifications', 'bell'],
        ['account', 'Account', 'user']
    ]
};

const PAGE_META = {
    home: ['Home', 'Your car care at a glance'],
    overview: ['Operations overview', 'Live workshop performance and priorities'],
    services: ['Services', 'Maintenance, diagnostics, detailing, protection and customization'],
    book: ['Book a service', 'Pick a date, time and payment method'],
    bookings: ['Bookings', 'Appointments, assignments and service status'],
    jobs: ['My jobs', 'Assigned work, notes and progress'],
    payments: ['Payments', 'Transactions, methods and verification'],
    reviews: ['Ratings', 'Verified feedback from completed bookings'],
    team: ['Team & access', 'Accounts, roles and permissions'],
    notifications: ['Notifications', 'Booking, job, payment and review updates'],
    account: ['Account', 'Profile, security and account removal']
};

const CATEGORIES = ['Maintenance', 'Diagnostics', 'Detailing', 'Protection', 'Tires & Alignment', 'Customization'];
const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];
const TRANSITIONS = {
    Pending: ['Confirmed', 'Cancelled'],
    Confirmed: ['In Progress', 'Completed', 'Cancelled'],
    'In Progress': ['Completed', 'Cancelled'],
    Completed: [],
    Cancelled: []
};
const SLOT_TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    car: '<path d="M5 17h14M3 13l2-4.8A2 2 0 0 1 6.8 7h10.4a2 2 0 0 1 1.8 1.2L21 13v4H3v-4Z"/><circle cx="7.5" cy="17" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/><path d="M5 13h14"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>',
    sparkles: '<path d="m12 3 1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/><path d="m5 15 .8 1.7 1.7.8-1.7.8L5 20l-.8-1.7-1.7-.8 1.7-.8L5 15Z"/>',
    spark: '<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3 8 7.5 9.5 4.5-1.5 7.5-4.9 7.5-9.5V6L12 3Z"/>',
    'shield-check': '<path d="M12 3 4.5 6v5.5c0 4.6 3 8 7.5 9.5 4.5-1.5 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.5 12 2.3 2.3 4.7-4.8"/>',
    disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    activity: '<path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    'credit-card': '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    dollar: '<path d="M12 2v20M17 5.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    star: '<path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9L12 2.6Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M8 4h8M9.5 14h.01M14.5 14h.01M9.5 17h5"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M9 10h6M9 14h6M9 18h4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-6"/>',
    'trending-up': '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M3 21v-5h5M21 3v5h-5"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"/>',
    power: '<path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.2 4.1M6.3 6.4A18 18 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.2-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    gauge: '<path d="M12 14 16 9"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/><circle cx="12" cy="14" r="1.5"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    play: '<path d="m7 4 13 8-13 8V4Z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    'thumbs-up': '<path d="M7 10v11H3V10h4ZM7 11l4-8a2 2 0 0 1 3 1.7V9h5.2a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.8 20H7"/>',
    external: '<path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    circle: '<circle cx="12" cy="12" r="9"/>'
};

const FALLBACK_SERVICES = [
    { _id: 'fb-oil', name: 'Engine Oil & Filter Change', category: 'Maintenance', description: 'Premium synthetic oil change with filter replacement, fluid top-up and a 20-point safety check.', price: 450, duration: 30, isAvailable: true },
    { _id: 'fb-brakes', name: 'Brake Inspection & Service', category: 'Maintenance', description: 'Full brake system check covering pads, discs, fluid and calipers, with a clear repair report.', price: 300, duration: 45, isAvailable: true },
    { _id: 'fb-diag', name: 'Full Vehicle Diagnostic', category: 'Diagnostics', description: 'Computer-assisted 40-point inspection with a technician-reviewed health report and repair priorities.', price: 600, duration: 60, isAvailable: true },
    { _id: 'fb-interior', name: 'Premium Interior Detailing', category: 'Detailing', description: 'Deep cabin cleaning, leather care, steam sanitisation and streak-free glass for a showroom feel.', price: 1200, duration: 120, isAvailable: true },
    { _id: 'fb-ceramic', name: 'Ceramic Coating', category: 'Protection', description: 'Multi-stage paint preparation and a hydrophobic ceramic layer for lasting gloss and protection.', price: 3500, duration: 240, isAvailable: true },
    { _id: 'fb-paint', name: 'Paint Correction & Polish', category: 'Detailing', description: 'Machine polishing that removes swirl marks and light scratches to restore depth and clarity.', price: 2200, duration: 180, isAvailable: true },
    { _id: 'fb-tires', name: 'Tire Rotation & Alignment', category: 'Tires & Alignment', description: 'Four-wheel alignment and tire rotation for even wear, stable handling and a quieter ride.', price: 700, duration: 60, isAvailable: true },
    { _id: 'fb-ac', name: 'AC Performance Service', category: 'Maintenance', description: 'Refrigerant check, cabin filter replacement and full airflow performance tuning.', price: 850, duration: 60, isAvailable: true },
    { _id: 'fb-battery', name: 'Battery & Electrical Check', category: 'Diagnostics', description: 'Battery health test, charging system check and diagnostics for lights, sensors and electronics.', price: 300, duration: 30, isAvailable: true },
    { _id: 'fb-spoilers', name: 'Spoilers & Body Styling', category: 'Customization', description: 'Sport spoilers, lips and body accents supplied, colour-matched and fitted for a clean, aggressive stance.', price: 4500, duration: 180, isAvailable: true },
    { _id: 'fb-screen', name: 'Infotainment Screen Upgrade', category: 'Customization', description: 'Apple CarPlay and Android Auto touchscreen upgrades with reversing camera support, fitted and tested.', price: 6500, duration: 120, isAvailable: true },
    { _id: 'fb-ambient', name: 'Ambient Lighting Kit', category: 'Customization', description: 'Custom cabin ambient lighting with app-controlled colours, hidden wiring and a factory-style finish.', price: 2800, duration: 90, isAvailable: true },
    { _id: 'fb-wrap', name: 'Color Swap & Wrap', category: 'Customization', description: 'Full or partial colour-change wrap using premium vinyl, with panel preparation and a gloss or satin finish.', price: 12500, duration: 360, isAvailable: true },
    { _id: 'fb-led', name: 'LED Headlight Upgrade', category: 'Customization', description: 'High-output LED headlight conversion with projector alignment, beam check and canbus-ready fitting.', price: 3200, duration: 90, isAvailable: true },
    { _id: 'fb-tint', name: 'Window Tint & Film', category: 'Customization', description: 'Premium heat-rejection window tint for privacy and UV protection, computer-cut and bubble-free.', price: 2400, duration: 120, isAvailable: true }
];

function fallbackReviews() {
    const ago = days => new Date(Date.now() - days * 86400000).toISOString();
    return [
        { _id: 'fr1', rating: 5, comment: 'Quick, transparent and spotless. The oil change was finished in under 30 minutes.', customer: { fullName: 'Omar Khaled' }, service: { name: 'Engine Oil & Filter Change' }, createdAt: ago(4) },
        { _id: 'fr2', rating: 5, comment: 'My car feels brand new inside. The attention to detail is exceptional.', customer: { fullName: 'Salma Nabil' }, service: { name: 'Premium Interior Detailing' }, createdAt: ago(9) },
        { _id: 'fr3', rating: 5, comment: 'They found the issue my previous garage missed and explained every repair priority clearly.', customer: { fullName: 'Ahmed Fathy' }, service: { name: 'Full Vehicle Diagnostic' }, createdAt: ago(14) },
        { _id: 'fr4', rating: 5, comment: 'Safe, fast and fairly priced. The brake report with photos was a great touch.', customer: { fullName: 'Laila Samir' }, service: { name: 'Brake Inspection & Service' }, createdAt: ago(21) },
        { _id: 'fr5', rating: 4, comment: 'Deep gloss and easy to clean. Worth the investment.', customer: { fullName: 'Salma Nabil' }, service: { name: 'Ceramic Coating' }, createdAt: ago(30) },
        { _id: 'fr6', rating: 5, comment: 'Swirl marks are gone and the paint looks deeper than the day I bought it.', customer: { fullName: 'Ahmed Fathy' }, service: { name: 'Paint Correction & Polish' }, createdAt: ago(38) }
    ];
}

// ---------------------------------------------------------------------
// STATE
// ---------------------------------------------------------------------
function readStoredUser() {
    try {
        const raw = JSON.parse(localStorage.getItem('user'));
        return raw && typeof raw === 'object' ? normalizeUser(raw) : null;
    } catch (error) {
        return null;
    }
}

const state = {
    token: localStorage.getItem('token') || null,
    me: readStoredUser(),
    tab: '',
    services: [],
    reviews: [],
    bookings: [],
    payments: [],
    recommendations: [],
    dashboard: {},
    users: [],
    mechanics: [],
    notifications: { items: [], unread: 0 },
    modal: null,
    notifOpen: false,
    accountMenu: false,
    mobileNav: false,
    landingMenu: false,
    landingServiceFilter: 'All',
    serviceFilter: 'All',
    bookingFilter: 'All',
    opsBookingFilter: 'All',
    jobFilter: 'Active',
    payFilter: 'All',
    ratingFilter: 'All',
    notifFilter: 'All',
    teamFilter: 'All',
    booking: { serviceId: null, date: '', time: '', paymentMethod: 'Cash', slots: null, slotsLoading: false, slotsError: '' },
    chat: { open: false, messages: [], suggestions: [], status: { configured: false, model: 'gemini-2.5-flash' }, loading: false, draft: '', error: '' },
    publicLoaded: false,
    publicError: false,
    refreshRecsLoading: false,
    booted: false
};

// ---------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------
const $ = selector => document.querySelector(selector);

function normalizeUser(user) {
    return {
        id: user.id || user._id || '',
        fullName: user.fullName || user.full_name || 'Workshop user',
        email: user.email || '',
        phone: user.phone || '',
        role: ['Customer', 'Mechanic', 'Manager', 'Admin'].includes(user.role) ? user.role : 'Customer',
        status: user.status || 'Active',
        createdAt: user.createdAt || ''
    };
}

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function icon(name, cls = '') {
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.circle}</svg>`;
}

function brandLogo(cls = '') {
    return `<span class="brand-logo ${cls}"><img src="${LOGO_SRC}" alt="New Care Car Repair Shop logo"></span>`;
}

function initials(name) {
    return String(name || 'NC').trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('') || 'NC';
}

function hashIndex(value, mod) {
    let hash = 0;
    for (const char of String(value || '')) hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0;
    return Math.abs(hash) % mod;
}

function avatar(name, extraClass = '') {
    return `<span class="avatar av-${hashIndex(name, 6)} ${extraClass}" aria-hidden="true">${esc(initials(name))}</span>`;
}

function money(amount) {
    const value = Number(amount || 0);
    return 'EGP ' + value.toLocaleString('en-US', { maximumFractionDigits: value % 1 ? 2 : 0 });
}

function compactMoney(amount) {
    const value = Number(amount || 0);
    if (value >= 1000000) return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(Math.round(value));
}

function fmtDate(value, opts = {}) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC', ...opts });
}

function timeAgo(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return fmtDate(value, { year: undefined });
}

function getToday() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function minutesFromTime(value) {
    const [hours, minutes] = String(value || '0:0').split(':').map(Number);
    return hours * 60 + minutes;
}

function getId(value) {
    if (value && typeof value === 'object') return String(value._id || value.id || '');
    return String(value || '');
}

function stars(rating, extraClass = '') {
    const rounded = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return `<span class="stars ${extraClass}" role="img" aria-label="${Number(rating || 0).toFixed(1)} out of 5 stars">${[1, 2, 3, 4, 5].map(n => `<svg class="ico star-ico ${n <= rounded ? 'is-on' : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS.star}</svg>`).join('')}</span>`;
}

function tag(status) {
    const label = String(status || '—');
    const key = label.toLowerCase().replace(/\s+/g, '-');
    return `<span class="tag tag-${esc(key)}"><span class="tag-dot"></span>${esc(label)}</span>`;
}

function roleBadge(role) {
    return `<span class="role-badge role-${String(role).toLowerCase()}">${icon(ROLE_META[role]?.icon || 'user')}${esc(role)}</span>`;
}

function serviceIcon(category) {
    return { Maintenance: 'wrench', Diagnostics: 'activity', Detailing: 'sparkles', Protection: 'shield', 'Tires & Alignment': 'disc', Customization: 'sliders' }[category] || 'wrench';
}

function categoryClass(category) {
    return 'cat-' + String(category || 'Maintenance').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function paymentMethodLabel(method) {
    return { Cash: 'Cash at workshop', InstaPay: 'InstaPay transfer', 'Vodafone Cash': 'Vodafone Cash wallet' }[method] || method || 'Not specified';
}

function paymentMethodIcon(method) {
    return method === 'Cash' ? 'dollar' : method === 'InstaPay' ? 'zap' : 'phone';
}

function summarizeReviews(list) {
    const items = Array.isArray(list) ? list : [];
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const review of items) {
        const rating = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 0)));
        dist[rating] += 1;
        sum += Number(review.rating) || 0;
    }
    return { count: items.length, avg: items.length ? sum / items.length : 0, dist };
}

function publicServices() {
    const available = state.services.filter(service => service.isAvailable !== false);
    return available.length ? available : FALLBACK_SERVICES;
}

function publicReviews() {
    return state.reviews.length ? state.reviews : fallbackReviews();
}

function serviceStats(serviceId) {
    const list = state.reviews.filter(review => getId(review.service) === String(serviceId));
    const summary = summarizeReviews(list);
    return { avg: summary.avg, count: summary.count };
}

function getService(serviceId) {
    return state.services.find(service => String(service._id) === String(serviceId));
}

function allowedTabsFor(role) {
    const tabs = new Set((NAV[role] || NAV.Customer).map(item => item[0]));
    if (role === 'Customer') tabs.add('book');
    return tabs;
}

function defaultTabFor(role) {
    return role === 'Customer' ? 'home' : role === 'Mechanic' ? 'jobs' : 'overview';
}

function greetingForNow() {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

function emptyState(iconName, title, text, actionHtml = '') {
    return `<div class="empty-state"><span class="empty-icon">${icon(iconName)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${actionHtml}</div>`;
}

function notifIcon(type) {
    return { booking: 'calendar', payment: 'receipt', review: 'star', job: 'wrench', account: 'user', system: 'sparkles' }[type] || 'bell';
}

let toastTimer = null;
function toast(message) {
    const node = $('#toast');
    if (!node) return;
    node.innerHTML = `${icon('check-circle')}<span>${esc(message)}</span>`;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 3600);
}

// Date helpers for landing/dashboard
function relativeDateLabel(value) {
    const label = timeAgo(value);
    return label || fmtDate(value);
}

// ---------------------------------------------------------------------
// API + SESSION
// ---------------------------------------------------------------------
async function api(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    let response;
    try {
        response = await fetch(API_BASE + path, { ...options, headers });
    } catch (error) {
        const networkError = new Error('Cannot reach the server. Make sure the app is running and try again.');
        networkError.status = 0;
        throw networkError;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const apiError = new Error(data.message || 'Something went wrong. Please try again.');
        apiError.status = response.status;
        throw apiError;
    }
    return data;
}

function persistSession() {
    if (state.token) localStorage.setItem('token', state.token);
    else localStorage.removeItem('token');
    if (state.me) localStorage.setItem('user', JSON.stringify(state.me));
    else localStorage.removeItem('user');
}

function clearSession() {
    state.token = null;
    state.me = null;
    state.tab = '';
    state.bookings = [];
    state.payments = [];
    state.recommendations = [];
    state.dashboard = {};
    state.users = [];
    state.mechanics = [];
    state.notifications = { items: [], unread: 0 };
    state.notifOpen = false;
    state.accountMenu = false;
    state.mobileNav = false;
    state.chat = { open: false, messages: [], suggestions: [], status: { configured: false, model: 'gemini-2.5-flash' }, loading: false, draft: '', error: '' };
    state.booking = { serviceId: null, date: '', time: '', paymentMethod: 'Cash', slots: null, slotsLoading: false, slotsError: '' };
    state.serviceFilter = 'All';
    state.bookingFilter = 'All';
    state.opsBookingFilter = 'All';
    state.jobFilter = 'Active';
    state.payFilter = 'All';
    state.ratingFilter = 'All';
    state.notifFilter = 'All';
    state.teamFilter = 'All';
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

async function loadPublicData() {
    try {
        const [services, reviews] = await Promise.all([api('/services'), api('/reviews')]);
        state.services = Array.isArray(services) ? services : [];
        state.reviews = Array.isArray(reviews) ? reviews : [];
        state.publicError = false;
    } catch (error) {
        console.warn('Public data could not be loaded:', error.message);
        state.publicError = true;
    }
    state.publicLoaded = true;
}

async function loadData() {
    // Public data first so the catalog and reviews stay in sync for every role.
    const [services, reviews, meResponse, bookings, notificationData, chatStatus] = await Promise.all([
        api('/services'),
        api('/reviews'),
        api('/auth/me'),
        api('/bookings'),
        api('/notifications'),
        api('/chat/status')
    ]);

    state.services = Array.isArray(services) ? services : [];
    state.reviews = Array.isArray(reviews) ? reviews : [];
    state.bookings = Array.isArray(bookings) ? bookings : [];
    state.notifications = { items: notificationData.items || [], unread: notificationData.unread || 0 };
    state.chat.status = chatStatus || state.chat.status;
    if (meResponse?.user) {
        state.me = normalizeUser(meResponse.user);
        persistSession();
    }

    const role = state.me.role;
    if (role === 'Customer') {
        const [payments, recommendations] = await Promise.all([api('/payments'), api('/recommendations')]);
        state.payments = Array.isArray(payments) ? payments : [];
        state.recommendations = Array.isArray(recommendations.items) ? recommendations.items : [];
        state.dashboard = {};
        state.users = [];
        state.mechanics = [];
    } else if (role === 'Mechanic') {
        state.payments = [];
        state.recommendations = [];
        state.dashboard = {};
        state.users = [];
        state.mechanics = [];
    } else {
        const tasks = [api('/payments'), api('/dashboard'), api('/users/mechanics')];
        if (role === 'Admin') tasks.push(api('/users'));
        const [payments, dashboard, mechanics, users] = await Promise.all(tasks);
        state.payments = Array.isArray(payments) ? payments : [];
        state.dashboard = dashboard || {};
        state.mechanics = Array.isArray(mechanics) ? mechanics : [];
        state.users = Array.isArray(users) ? users : [];
        state.recommendations = [];
    }

    if (!state.tab || !allowedTabsFor(role).has(state.tab)) state.tab = defaultTabFor(role);
}

// ---------------------------------------------------------------------
// SHARED CARD HELPERS
// ---------------------------------------------------------------------
function reviewCard(review, opts = {}) {
    const name = review.customer?.fullName || 'Verified customer';
    const serviceName = review.service?.name || 'Workshop service';
    const comment = review.comment || 'Rated the service without a written comment.';
    return `
        <article class="review-card">
            <div class="review-card-head">
                <div class="person">${avatar(name)}<div><strong>${esc(name)}</strong><span>${esc(relativeDateLabel(review.createdAt))}</span></div></div>
                ${opts.canDelete ? `<button class="icon-btn danger-hover" data-action="delete-review" data-id="${esc(review._id)}" title="Delete review" aria-label="Delete review">${icon('trash')}</button>` : ''}
            </div>
            <div class="review-card-rating">${stars(review.rating)}<span class="mini-service-pill">${esc(serviceName)}</span></div>
            <p class="review-comment">“${esc(comment)}”</p>
            <div class="review-verified">${icon('shield-check')} Verified completed booking</div>
        </article>`;
}

function ratingSummaryBlock(reviews) {
    const summary = summarizeReviews(reviews);
    return `
        <div class="rating-summary-card">
            <div class="rating-score">
                <span class="eyebrow">VERIFIED RATING</span>
                <div class="score-row"><strong>${summary.count ? summary.avg.toFixed(1) : '—'}</strong><span>/ 5</span></div>
                ${stars(summary.avg)}
                <p>${summary.count} verified review${summary.count === 1 ? '' : 's'} from completed bookings</p>
            </div>
            <div class="rating-bars">
                ${[5, 4, 3, 2, 1].map(star => {
                    const count = summary.dist[star];
                    const pct = summary.count ? Math.round((count / summary.count) * 100) : 0;
                    return `<div class="rating-bar-row"><span>${star} ${icon('star', 'fill')}</span><div class="bar-track"><i style="width:${pct}%"></i></div><b>${count}</b></div>`;
                }).join('')}
            </div>
        </div>`;
}

// ---------------------------------------------------------------------
// LANDING PAGE
// ---------------------------------------------------------------------
function landingCategories() {
    const present = new Set(publicServices().map(service => service.category));
    return ['All', ...CATEGORIES.filter(category => present.has(category))];
}

function filteredLandingServices() {
    const list = publicServices();
    return state.landingServiceFilter === 'All' ? list : list.filter(service => service.category === state.landingServiceFilter);
}

function landingServiceCards() {
    const list = filteredLandingServices();
    if (!list.length) return emptyState('wrench', 'No services in this category yet', 'Try another category or check back shortly.');
    return list.map(service => {
        const stats = state.reviews.length ? serviceStats(service._id) : { avg: 0, count: 0 };
        return `
            <article class="service-tile ${categoryClass(service.category)}">
                <div class="service-tile-top">
                    <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                    <span class="cat-label">${esc(service.category)}</span>
                </div>
                <h3>${esc(service.name)}</h3>
                <p>${esc(service.description)}</p>
                <div class="service-tile-meta">
                    <div class="price-stack"><strong>${money(service.price)}</strong><span>${icon('clock')} ${esc(service.duration)} min${stats.count ? ` · ${stats.avg.toFixed(1)} ${icon('star', 'fill')}` : ''}</span></div>
                    <button class="btn btn-soft btn-sm" data-action="open-auth" data-mode="register" data-role="Customer">Book ${icon('arrow-up-right')}</button>
                </div>
            </article>`;
    }).join('');
}

function renderLanding() {
    const reviews = publicReviews();
    const services = publicServices();
    const summary = summarizeReviews(reviews);
    const avg = summary.count ? summary.avg.toFixed(1) : '4.8';
    const featuredReviews = reviews.slice(0, 6);

    // Top rated service for the recommendations preview banner.
    const ranked = services.map(service => ({ service, stats: serviceStats(service._id) }))
        .sort((a, b) => (b.stats.avg * Math.min(b.stats.count, 5) + b.stats.count) - (a.stats.avg * Math.min(a.stats.count, 5) + a.stats.count));
    const topPick = ranked[0]?.service || services[0];

    return `
    <div class="landing" id="top">
        <header class="landing-nav">
            <div class="container nav-inner">
                <a href="#top" class="brand" aria-label="New Care Smart Workshop home">
                    ${brandLogo()}
                    <span class="brand-text"><strong>NEW CARE</strong><span>Smart Workshop</span></span>
                </a>
                <nav class="landing-links" aria-label="Landing navigation">
                    <a href="#services">Services</a>
                    <a href="#platform">Platform</a>
                    <a href="#workshop">Workshop</a>
                    <a href="#reviews">Reviews</a>
                    <a href="#contact">Contact</a>
                </nav>
                <div class="landing-nav-actions">
                    <button class="btn btn-ghost btn-sm" data-action="open-auth" data-mode="login">Sign in</button>
                    <button class="btn btn-primary btn-sm" data-action="open-auth" data-mode="register">Create account ${icon('arrow-right')}</button>
                    <button class="icon-btn mobile-only" data-action="toggle-landing-menu" aria-label="Toggle menu" aria-expanded="${state.landingMenu}">${icon(state.landingMenu ? 'x' : 'menu')}</button>
                </div>
            </div>
            ${state.landingMenu ? `
            <div class="landing-mobile-menu">
                <a href="#services" data-action="close-landing-menu">Services</a>
                <a href="#platform" data-action="close-landing-menu">Platform</a>
                <a href="#workshop" data-action="close-landing-menu">Workshop</a>
                <a href="#reviews" data-action="close-landing-menu">Reviews</a>
                <a href="#contact" data-action="close-landing-menu">Contact</a>
                <div class="row">
                    <button class="btn btn-soft" data-action="open-auth" data-mode="login">Sign in</button>
                    <button class="btn btn-primary" data-action="open-auth" data-mode="register">Create account</button>
                </div>
            </div>` : ''}
        </header>

        <section class="hero">
            <div class="hero-glow hero-glow-a"></div>
            <div class="hero-glow hero-glow-b"></div>
            <div class="container hero-grid">
                <div class="hero-copy">
                    <span class="eyebrow"><i class="pulse-dot"></i> NEW CARE CAR REPAIR SHOP · SMART WORKSHOP</span>
                    <h1>Car repair,<br><span class="grad-text">engineered around you.</span></h1>
                    <p class="hero-lead">From precision diagnostics to showroom-grade detailing and bespoke customization — book in minutes, follow every step in real time, and let our Gemini-powered assistant guide your next service.</p>
                    <div class="hero-actions">
                        <button class="btn btn-primary btn-lg" data-action="open-auth" data-mode="register" data-role="Customer">Book your first service ${icon('arrow-right')}</button>
                        <a class="btn btn-glass btn-lg" href="#services">${icon('grid')} Explore services</a>
                    </div>
                    <div class="hero-trust">
                        <div class="avatar-stack">
                            ${['OK', 'SN', 'AF', 'LS'].map((text, i) => `<span class="avatar av-${i + 1}">${text}</span>`).join('')}
                        </div>
                        <div>
                            <div class="trust-line">${stars(summary.avg)}<strong>${avg}</strong><span>from ${summary.count} verified reviews</span></div>
                            <span class="trust-sub">Trusted by 20k+ drivers across Cairo</span>
                        </div>
                    </div>
                </div>

                <div class="hero-visual">
                    <div class="hero-photo">
                        <img src="${IMG.hero}" alt="Glossy black luxury sedan after premium workshop care">
                        <div class="hero-photo-shade"></div>
                        <div class="hero-photo-top">
                            <span class="live-pill"><i class="pulse-dot"></i> Live workshop</span>
                            <span class="mono-tag">CAIRO · EG</span>
                        </div>
                        <div class="hero-photo-bottom">
                            <div><span class="kicker">PRECISION IN EVERY DETAIL</span><h3>Where engineering meets craft.</h3></div>
                            <button class="round-btn" data-action="open-auth" data-mode="login" aria-label="Sign in to the workshop">${icon('arrow-up-right')}</button>
                        </div>
                    </div>
                    <div class="float-card float-bay">
                        <span class="float-icon">${icon('gauge')}</span>
                        <div><strong>3 bays active</strong><span>2 lifts available today</span></div>
                    </div>
                    <div class="float-card float-ai">
                        <span class="float-icon ai">${icon('sparkles')}</span>
                        <div><strong>New Care AI</strong><span>Powered by Gemini</span></div>
                    </div>
                    <div class="float-card float-rating">
                        <span class="rating-ring"><strong>${avg}</strong></span>
                        <div><strong>Rated by drivers</strong><span>${summary.count} verified reviews</span></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="stats-band" aria-label="Workshop statistics">
            <div class="container stats-grid">
                <div><strong>10<span>+</span></strong><p>Years of experience</p></div>
                <div><strong>20k<span>+</span></strong><p>Happy drivers</p></div>
                <div><strong>${avg}<span>/5</span></strong><p>Average driver rating</p></div>
                <div><strong>${services.length}<span>+</span></strong><p>Signature services</p></div>
            </div>
        </section>

        <section class="section section-services" id="services">
            <div class="container">
                <div class="section-head split">
                    <div>
                        <span class="eyebrow">WHAT WE DO</span>
                        <h2>Dealer-level care.<br>Without the dealer wait.</h2>
                    </div>
                    <p>Every job starts with a clear diagnosis and ends with a digital report. From routine care to spoilers, ambient lighting, LED headlights, screens, window tint and full colour swaps — pick your slot and follow the work from request to finish.</p>
                </div>
                <div class="chip-row" id="landing-cat-chips">
                    ${landingCategories().map(category => `<button class="chip ${state.landingServiceFilter === category ? 'is-active' : ''}" data-action="landing-filter" data-filter="${esc(category)}">${esc(category)}</button>`).join('')}
                </div>
                <div class="landing-services-grid" id="landing-service-grid">${landingServiceCards()}</div>
                <div class="services-foot">
                    <span>${icon('shield-check')} Genuine parts · Transparent pricing · Digital service records</span>
                    <button class="text-link" data-action="open-auth" data-mode="register" data-role="Customer">Create an account to book ${icon('arrow-right')}</button>
                </div>
            </div>
        </section>

        <section class="section section-platform" id="platform">
            <div class="container">
                <div class="section-head centered">
                    <span class="eyebrow">SMART WORKSHOP PLATFORM</span>
                    <h2>One platform. Four focused workspaces.</h2>
                    <p>Customers book and track. Mechanics run their bay. Managers keep operations moving. Admins stay in control — all in one secure, real-time system.</p>
                </div>

                <div class="platform-window" aria-label="Smart Workshop platform preview">
                    <div class="window-bar">
                        <div class="window-dots"><i></i><i></i><i></i></div>
                        <div class="window-url">${icon('lock')} newcare-workshop.app/overview</div>
                        <span class="window-tag">Product preview</span>
                    </div>
                    <div class="mock-app">
                        <aside class="mock-side">
                            <div class="mock-brand">${brandLogo('xs')}<div><strong>NEW CARE</strong><span>Smart Workshop</span></div></div>
                            <div class="mock-nav-label">WORKSPACE</div>
                            <div class="mock-nav-item is-active">${icon('chart')} Overview</div>
                            <div class="mock-nav-item">${icon('calendar')} Bookings <span class="mock-badge">2</span></div>
                            <div class="mock-nav-item">${icon('receipt')} Payments</div>
                            <div class="mock-nav-item">${icon('wrench')} Services</div>
                            <div class="mock-nav-item">${icon('star')} Ratings</div>
                            <div class="mock-nav-label">TEAM</div>
                            <div class="mock-nav-item">${icon('users')} Mechanics</div>
                            <div class="mock-nav-item">${icon('bell')} Notifications</div>
                            <div class="mock-ai-card">
                                <span>${icon('sparkles')}</span>
                                <strong>New Care AI</strong>
                                <p>“2 bookings need confirmation today.”</p>
                            </div>
                        </aside>
                        <div class="mock-main">
                            <div class="mock-top">
                                <div><span class="mock-kicker">OPERATIONS OVERVIEW</span><h4>Good morning, Nour</h4></div>
                                <div class="mock-user">${avatar('Nour Hassan', 'sm')}<div><strong>Nour Hassan</strong><span>Manager</span></div></div>
                            </div>
                            <div class="mock-kpis">
                                <div><span>Collected revenue</span><strong>EGP 48,250</strong><small>${icon('trending-up')} Paid invoices</small></div>
                                <div><span>Total bookings</span><strong>132</strong><small>${icon('calendar')} 2 awaiting confirmation</small></div>
                                <div><span>Active jobs</span><strong>14</strong><small>${icon('wrench')} Across 2 mechanics</small></div>
                                <div><span>Average rating</span><strong>${avg}<i>/5</i></strong><small>${icon('star', 'fill')} ${summary.count} verified reviews</small></div>
                            </div>
                            <div class="mock-grid">
                                <div class="mock-card mock-chart-card">
                                    <div class="mock-card-head"><div><strong>Revenue performance</strong><span>Last 6 months · paid payments</span></div><span class="mock-pill">Live</span></div>
                                    <div class="mock-chart">
                                        ${[42, 58, 50, 74, 63, 88].map((h, i) => `<div class="mock-bar-col"><div class="mock-bar" style="height:${h}%"><i></i></div><span>${['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</span></div>`).join('')}
                                    </div>
                                </div>
                                <div class="mock-card">
                                    <div class="mock-card-head"><div><strong>Booking pipeline</strong><span>Live status mix</span></div></div>
                                    <div class="mock-pipeline">
                                        <div><span><i class="pd pending"></i>Pending</span><b>2</b></div>
                                        <div><span><i class="pd confirmed"></i>Confirmed</span><b>5</b></div>
                                        <div><span><i class="pd progress"></i>In progress</span><b>3</b></div>
                                        <div><span><i class="pd completed"></i>Completed</span><b>118</b></div>
                                        <div><span><i class="pd cancelled"></i>Cancelled</span><b>4</b></div>
                                    </div>
                                </div>
                            </div>
                            <div class="mock-grid mock-grid-even">
                                <div class="mock-card mock-reco">
                                    <div class="mock-card-head"><div><strong>Smart recommendation</strong><span>Personalised for Omar Khaled</span></div><span class="mini-badge rec">${icon('sparkles')} Top pick</span></div>
                                    <div class="mock-reco-row"><span class="service-icon cat-protection">${icon('shield')}</span><div><strong>${esc(topPick?.name || 'Ceramic Coating')}</strong><p>Protect your finish · ${money(topPick?.price || 3500)}</p></div></div>
                                </div>
                                <div class="mock-card mock-ai-chat">
                                    <div class="mock-card-head"><div><strong>New Care AI</strong><span>Gemini-powered assistant</span></div><span class="ai-dot"></span></div>
                                    <div class="mock-bubble user">Recommend a service for my car</div>
                                    <div class="mock-bubble ai">${icon('sparkles')} Based on your history, Ceramic Coating is your top pick. Rated ${avg}/5 by verified drivers.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="feature-grid">
                    <article class="feature-card">
                        <span class="feature-icon">${icon('sparkles')}</span>
                        <span class="eyebrow">GEMINI-POWERED</span>
                        <h3>An assistant that knows your workshop</h3>
                        <p>Ask about services, bookings, payments or assigned jobs. Answers are grounded in live account data, never generic guesswork.</p>
                    </article>
                    <article class="feature-card">
                        <span class="feature-icon">${icon('trending-up')}</span>
                        <span class="eyebrow">RECOMMENDATIONS</span>
                        <h3>Personal picks, not a generic menu</h3>
                        <p>Your service history, maintenance intervals and verified ratings combine to surface the three services that make the most sense next.</p>
                    </article>
                    <article class="feature-card">
                        <span class="feature-icon">${icon('bell')}</span>
                        <span class="eyebrow">NOTIFICATIONS</span>
                        <h3>Every hand-off, instantly visible</h3>
                        <p>Booking confirmations, job assignments, payment checks and review alerts land in one clear inbox with unread counts and quick actions.</p>
                    </article>
                    <article class="feature-card">
                        <span class="feature-icon">${icon('shield-check')}</span>
                        <span class="eyebrow">TRUSTED RATINGS</span>
                        <h3>Verified feedback, one review per job</h3>
                        <p>Only customers with a completed booking can rate a service, keeping averages honest for drivers and actionable for the team.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="section section-light" id="workshop">
            <div class="container light-grid">
                <div class="light-collage">
                    <div class="collage-shape"></div>
                    <div class="collage-main"><img src="${IMG.mechanic}" alt="Certified technician diagnosing a vehicle in the New Care workshop"></div>
                    <div class="collage-small collage-a"><img src="${IMG.detailing}" alt="Detailer hand-washing a black sports car"></div>
                    <div class="collage-small collage-b"><img src="${IMG.workshop}" alt="Classic cars inside a bright, organised workshop"></div>
                    <div class="collage-badge"><strong>Since 2014</strong><span>10+ years of honest craft</span></div>
                </div>
                <div class="light-copy">
                    <span class="eyebrow dark">THE NEW CARE STANDARD</span>
                    <h2>Old-school craftsmanship.<br>New-school precision.</h2>
                    <p>Founded in Cairo, New Care Car Repair Shop brings certified technicians, dealer-grade tooling and a transparent digital process together under one roof. No mystery invoices. No unnecessary work. Just the care your car actually needs.</p>
                    <div class="check-grid">
                        <div>${icon('check-circle')}<span>Certified technicians</span></div>
                        <div>${icon('check-circle')}<span>Transparent digital reports</span></div>
                        <div>${icon('check-circle')}<span>Eco-conscious products</span></div>
                        <div>${icon('check-circle')}<span>Genuine parts & fluids</span></div>
                        <div>${icon('check-circle')}<span>Real-time job updates</span></div>
                        <div>${icon('check-circle')}<span>Fair, upfront pricing</span></div>
                    </div>
                    <div class="light-actions">
                        <button class="btn btn-dark btn-lg" data-action="open-auth" data-mode="register" data-role="Customer">Create your account ${icon('arrow-right')}</button>
                        <a href="#reviews" class="text-link dark">Read driver stories ${icon('arrow-right')}</a>
                    </div>
                </div>
            </div>
            <div class="container">
                <div class="light-stats">
                    <div><strong>10+</strong><span>Years experience</span></div>
                    <div><strong>20k+</strong><span>Happy customers</span></div>
                    <div><strong>${avg}</strong><span>Average rating</span></div>
                    <div><strong>98%</strong><span>On-time delivery</span></div>
                </div>
            </div>
        </section>

        <section class="section section-reviews" id="reviews">
            <div class="container">
                <div class="section-head split">
                    <div>
                        <span class="eyebrow">RATINGS & RECOMMENDATIONS</span>
                        <h2>Trusted by drivers.<br>Rated in the open.</h2>
                    </div>
                    <p>Every review comes from a completed booking. Explore what drivers say, then let smart recommendations match you with the right next service.</p>
                </div>
                ${ratingSummaryBlock(reviews)}
                <div class="landing-reviews-grid">${featuredReviews.map(review => reviewCard(review)).join('')}</div>

                <div class="reco-banner">
                    <div class="reco-copy">
                        <span class="feature-icon">${icon('sparkles')}</span>
                        <span class="eyebrow">SMART RECOMMENDATIONS</span>
                        <h3>Personal picks, not guesswork.</h3>
                        <p>Our recommendation engine scores available services against your service history, maintenance intervals, verified ratings and current demand — balancing core care, detailing and a customization upgrade, then explaining exactly why each pick is there.</p>
                        <div class="reco-steps">
                            <span><b>01</b> Service history</span>
                            <span><b>02</b> Ratings & demand</span>
                            <span><b>03</b> Core, care & customization</span>
                        </div>
                        <button class="btn btn-primary" data-action="open-auth" data-mode="register" data-role="Customer">Get your picks ${icon('arrow-right')}</button>
                    </div>
                    <div class="reco-preview">
                        <div class="reco-preview-head"><span class="mini-badge rec">${icon('sparkles')} Top pick for you</span><span class="mono-tag">AI SCORED</span></div>
                        <div class="reco-preview-service">
                            <span class="service-icon ${categoryClass(topPick?.category || 'Protection')}">${icon(serviceIcon(topPick?.category || 'Protection'))}</span>
                            <div><strong>${esc(topPick?.name || 'Ceramic Coating')}</strong><span>${esc(topPick?.category || 'Protection')} · ${topPick?.duration || 240} min</span></div>
                            <b>${money(topPick?.price || 3500)}</b>
                        </div>
                        <div class="reco-why">${icon('spark')}<p><strong>Why this pick:</strong> ${summary.count ? `Rated ${avg}/5 by verified drivers and matched to your vehicle care profile.` : 'A high-impact way to protect your paint and keep that showroom finish.'}</p></div>
                        <div class="reco-preview-foot"><span>${icon('shield-check')} Booking takes under 60 seconds</span><span class="stars">${stars(Number(avg))}</span></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="section section-access" id="access">
            <div class="container">
                <div class="section-head centered">
                    <span class="eyebrow">ONE SYSTEM · FOUR ROLES</span>
                    <h2>A focused workspace for every role.</h2>
                    <p>Sign in or create an account as a Customer, Mechanic, Manager or Admin. Each role gets exactly the tools and permissions it needs.</p>
                </div>
                <div class="role-grid">
                    ${Object.entries(ROLE_META).map(([role, meta]) => `
                        <button class="role-card role-card-${role.toLowerCase()}" data-action="open-auth" data-mode="login" data-role="${role}">
                            <span class="role-card-icon">${icon(meta.icon)}</span>
                            <span class="role-card-copy">
                                <strong>${role}</strong>
                                <span>${esc(meta.tagline)}</span>
                            </span>
                            <span class="role-card-arrow">${icon('arrow-up-right')}</span>
                        </button>`).join('')}
                </div>
                <div class="cta-panel">
                    <div class="cta-glow"></div>
                    <span class="eyebrow">READY WHEN YOU ARE</span>
                    <h2>Your next service, simplified.</h2>
                    <p>Join New Care on Smart Workshop — book in minutes, track every step and keep your car at its best.</p>
                    <div class="cta-actions">
                        <button class="btn btn-primary btn-lg" data-action="open-auth" data-mode="register" data-role="Customer">Create your account ${icon('arrow-right')}</button>
                        <button class="btn btn-glass btn-lg" data-action="open-auth" data-mode="login">Sign in</button>
                    </div>
                    <span class="cta-note">${icon('lock')} Secure authentication · Role-based access · Delete your account anytime</span>
                </div>
            </div>
        </section>

        <footer class="landing-footer" id="contact">
            <div class="container footer-grid">
                <div class="footer-brand">
                    <a href="#top" class="brand">${brandLogo()}<span class="brand-text"><strong>NEW CARE</strong><span>Smart Workshop</span></span></a>
                    <p>Precision maintenance, diagnostics and detailing — backed by a modern workshop platform that keeps customers, mechanics and managers on the same page.</p>
                    <div class="footer-contact">
                        <span>${icon('map-pin')} New Care Car Repair Shop, Cairo, Egypt</span>
                        <span>${icon('clock')} Sat–Thu 9:00 AM–8:00 PM · Fri 1:00–8:00 PM</span>
                        <span>${icon('phone')} +20 100 000 0000</span>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Explore</h4>
                    <a href="#services">Services</a>
                    <a href="#platform">Smart platform</a>
                    <a href="#workshop">Inside the workshop</a>
                    <a href="#reviews">Ratings & reviews</a>
                </div>
                <div class="footer-col">
                    <h4>Access</h4>
                    <button data-action="open-auth" data-mode="login">Sign in</button>
                    <button data-action="open-auth" data-mode="register">Create account</button>
                    <button data-action="open-auth" data-mode="login" data-role="Customer">Customer portal</button>
                    <button data-action="open-auth" data-mode="login" data-role="Mechanic">Mechanic workspace</button>
                    <button data-action="open-auth" data-mode="login" data-role="Manager">Manager workspace</button>
                    <button data-action="open-auth" data-mode="login" data-role="Admin">Admin workspace</button>
                </div>
                <div class="footer-col footer-demo">
                    <h4>Demo accounts</h4>
                    <p>Explore each role instantly with seeded demo credentials. Use the “Demo access” shortcuts on the sign-in form.</p>
                    <div class="footer-demo-grid">
                        <span><b>Customer</b> customer@smartworkshop.test</span>
                        <span><b>Mechanic</b> mechanic@smartworkshop.test</span>
                        <span><b>Manager</b> manager@smartworkshop.test</span>
                        <span><b>Admin</b> admin@smartworkshop.test</span>
                    </div>
                </div>
            </div>
            <div class="container footer-bottom">
                <span>© ${new Date().getFullYear()} New Care Car Repair Shop · Smart Workshop Management System</span>
                <span>Built with Node.js, Express, MongoDB & Google Gemini</span>
            </div>
        </footer>
    </div>`;
}

// ---------------------------------------------------------------------
// MODALS: AUTH, DELETE ACCOUNT, SERVICE EDITOR
// ---------------------------------------------------------------------
function openAuth(mode = 'login', role = 'Customer') {
    state.landingMenu = false;
    state.modal = {
        type: 'auth',
        mode: mode === 'register' ? 'register' : 'login',
        role: ROLE_META[role] ? role : 'Customer',
        error: '',
        busy: false,
        showPassword: false,
        form: { fullName: '', phone: '', email: '', password: '', inviteCode: '' }
    };
    renderModal();
}

function closeModal() {
    state.modal = null;
    renderModal();
}

function renderAuthPanel() {
    const modal = state.modal;
    const { mode, role, busy, error, form } = modal;
    const isRegister = mode === 'register';
    const needsInvite = isRegister && ['Manager', 'Admin'].includes(role);
    const roleHints = { Customer: 'Book & track', Mechanic: 'Manage jobs', Manager: 'Run operations', Admin: 'Full control' };

    return `
        <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog">${icon('x')}</button>
        <div class="auth-panel-scroll">
            <span class="eyebrow">${isRegister ? 'JOIN NEW CARE' : 'WELCOME BACK'}</span>
            <h2>${isRegister ? 'Create your account' : 'Sign in to your workspace'}</h2>
            <p class="modal-sub">${isRegister ? 'Choose your role and set up access in under a minute.' : 'Select your role, enter your credentials and pick up where you left off.'}</p>

            <div class="auth-tabs" role="tablist" aria-label="Authentication mode">
                <button type="button" role="tab" aria-selected="${!isRegister}" class="${!isRegister ? 'is-active' : ''}" data-action="auth-mode" data-mode="login">Sign in</button>
                <button type="button" role="tab" aria-selected="${isRegister}" class="${isRegister ? 'is-active' : ''}" data-action="auth-mode" data-mode="register">Sign up</button>
            </div>

            <div class="role-select-label">Continue as</div>
            <div class="role-options" role="group" aria-label="Account role">
                ${Object.keys(ROLE_META).map(item => `
                    <button type="button" class="role-option ${role === item ? 'is-active' : ''}" data-action="auth-role" data-role="${item}" aria-pressed="${role === item}">
                        <span class="role-opt-icon">${icon(ROLE_META[item].icon)}</span>
                        <span class="role-opt-text"><strong>${item}</strong><small>${roleHints[item]}</small></span>
                        ${role === item ? `<span class="role-opt-check">${icon('check')}</span>` : ''}
                    </button>`).join('')}
            </div>

            <form class="auth-form" data-form="auth" novalidate>
                ${isRegister ? `
                <div class="field-grid two">
                    <div class="field"><label for="auth-name">Full name</label><div class="input-wrap">${icon('user')}<input id="auth-name" name="fullName" autocomplete="name" placeholder="e.g. Omar Khaled" value="${esc(form.fullName || '')}" required></div></div>
                    <div class="field"><label for="auth-phone">Phone number</label><div class="input-wrap">${icon('phone')}<input id="auth-phone" name="phone" type="tel" autocomplete="tel" placeholder="+20 1XX XXX XXXX" value="${esc(form.phone || '')}" required></div></div>
                </div>` : ''}

                <div class="field"><label for="auth-email">Email address</label><div class="input-wrap">${icon('mail')}<input id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(form.email || '')}" required></div></div>
                <div class="field">
                    <label for="auth-password">Password</label>
                    <div class="input-wrap">${icon('lock')}<input id="auth-password" name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" placeholder="${isRegister ? '8+ characters, letter & number' : 'Enter your password'}" value="${esc(form.password || '')}" required><button type="button" class="input-action" data-action="toggle-password" aria-label="Show password">${icon('eye')}</button></div>
                </div>

                ${needsInvite ? `<div class="field"><label for="auth-invite">Staff invite code</label><div class="input-wrap">${icon('key')}<input id="auth-invite" name="inviteCode" autocomplete="off" placeholder="Provided by the workshop owner" value="${esc(form.inviteCode || '')}" required></div><small class="field-hint">${icon('shield')} Manager and Admin sign-up is protected by the server’s staff invite code.</small></div>` : ''}

                ${error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(error)}</span></div>` : ''}

                <button class="btn btn-primary btn-lg btn-block" type="submit" ${busy ? 'disabled' : ''}>
                    ${busy ? '<span class="spinner"></span> Please wait…' : `${isRegister ? 'Create' : 'Sign in as'} ${role} ${icon('arrow-right')}`}
                </button>
            </form>

            ${!isRegister ? `
            <div class="demo-box">
                <div class="demo-box-head"><span>${icon('zap')} Demo access</span><small>One click fills the seeded credentials</small></div>
                <div class="demo-chips">
                    ${Object.keys(ROLE_META).map(item => `<button type="button" class="demo-chip" data-action="demo-fill" data-role="${item}">${icon(ROLE_META[item].icon)} ${item}</button>`).join('')}
                </div>
            </div>` : ''}

            <p class="auth-switch">${isRegister ? 'Already have an account?' : 'New to New Care?'} <button type="button" class="text-btn" data-action="auth-mode" data-mode="${isRegister ? 'login' : 'register'}">${isRegister ? 'Sign in instead' : 'Create an account'}</button></p>
        </div>`;
}

function renderAuthModal() {
    // Preserve the open panel’s scroll position when role/mode switches re-render it.
    const previousScroll = $('.auth-panel-scroll')?.scrollTop || 0;
    const markup = `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="auth-modal" role="dialog" aria-modal="true" aria-label="${state.modal.mode === 'login' ? 'Sign in' : 'Create account'}">
                <aside class="auth-visual">
                    <div class="auth-visual-bg" style="background-image:url('${IMG.brandBackdrop}')"></div>
                    <div class="auth-visual-overlay"></div>
                    <div class="auth-visual-top">${brandLogo('sm')}<span>SMART WORKSHOP · NEW CARE</span></div>
                    <div class="auth-visual-copy">
                        <span class="eyebrow">CAR MAINTENANCE CENTER</span>
                        <h2>Precision care.<br>Intelligent workshop.</h2>
                        <p>One secure account for booking, live job tracking, AI assistance and verified ratings.</p>
                    </div>
                    <div class="auth-visual-stats">
                        <div><strong>3</strong><span>Active bays</span></div>
                        <div><strong>${Math.max(publicReviews().length, 10)}+</strong><span>Verified reviews</span></div>
                        <div><strong>24/7</strong><span>Online booking</span></div>
                    </div>
                </aside>
                <div class="auth-panel" id="auth-panel">${renderAuthPanel()}</div>
            </div>
        </div>`;
    const root = $('#modal-root');
    if (!root) return;
    root.innerHTML = markup;
    const scroller = $('.auth-panel-scroll');
    if (scroller) scroller.scrollTop = previousScroll;
}

function renderDeleteModal() {
    const modal = state.modal;
    const role = state.me?.role || 'Customer';
    const copy = {
        Customer: 'This permanently removes your profile, bookings, payments and reviews. Upcoming appointments are released immediately.',
        Mechanic: 'This removes your profile and notifications. Any active jobs assigned to you are unassigned and managers are alerted to reassign them.',
        Manager: 'This permanently removes your workspace access and notifications. Operational records created by the workshop are kept for reporting.',
        Admin: 'This permanently removes your admin access and notifications. The last active administrator cannot be deleted.'
    }[role];
    const form = modal.form || {};
    return `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="confirm-modal" role="dialog" aria-modal="true" aria-label="Delete account">
                <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog">${icon('x')}</button>
                <span class="confirm-icon danger">${icon('alert')}</span>
                <span class="eyebrow">DANGER ZONE · ${esc(role.toUpperCase())} ACCOUNT</span>
                <h2>Delete your account?</h2>
                <p class="modal-sub">${copy}</p>
                <ul class="danger-list">
                    <li>${icon('ban')} This action is permanent and cannot be undone.</li>
                    <li>${icon('lock')} Confirm with your password and the word DELETE.</li>
                </ul>
                <form data-form="delete-account" novalidate>
                    <div class="field"><label for="delete-password">Current password</label><div class="input-wrap">${icon('lock')}<input id="delete-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" value="${esc(form.password || '')}" required></div></div>
                    <div class="field"><label for="delete-confirm">Type <b>DELETE</b> to confirm</label><div class="input-wrap">${icon('alert')}<input id="delete-confirm" name="confirmation" autocomplete="off" autocapitalize="characters" placeholder="DELETE" value="${esc(form.confirmation || '')}" required></div></div>
                    ${modal.error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(modal.error)}</span></div>` : ''}
                    <div class="modal-actions">
                        <button type="button" class="btn btn-soft" data-action="close-modal" ${modal.busy ? 'disabled' : ''}>Keep my account</button>
                        <button type="submit" class="btn btn-danger" ${modal.busy ? 'disabled' : ''}>${modal.busy ? '<span class="spinner"></span> Deleting…' : `${icon('trash')} Delete permanently`}</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function openDeleteAccountModal() {
    state.accountMenu = false;
    state.modal = { type: 'delete-account', error: '', busy: false, form: { password: '', confirmation: '' } };
    renderModal();
}

function openServiceModal(serviceId = null) {
    const editing = serviceId ? getService(serviceId) : null;
    state.modal = {
        type: 'service',
        id: editing ? String(editing._id) : null,
        error: '',
        busy: false,
        form: editing ? {
            name: editing.name || '',
            category: editing.category || 'Maintenance',
            description: editing.description || '',
            price: String(editing.price ?? ''),
            duration: String(editing.duration ?? ''),
            isAvailable: editing.isAvailable ? 'true' : 'false'
        } : { name: '', category: 'Maintenance', description: '', price: '', duration: '45', isAvailable: 'true' }
    };
    renderModal();
}

function renderServiceModal() {
    const modal = state.modal;
    const form = modal.form || {};
    const editing = modal.id ? getService(modal.id) : null;
    return `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="confirm-modal service-modal" role="dialog" aria-modal="true" aria-label="${editing ? 'Edit service' : 'Add service'}">
                <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog">${icon('x')}</button>
                <span class="eyebrow">${editing ? 'EDIT SERVICE' : 'NEW SERVICE'}</span>
                <h2>${editing ? 'Update service details' : 'Add a service to the catalog'}</h2>
                <p class="modal-sub">Changes are live immediately for customers and the AI assistant.</p>
                <form data-form="service" novalidate>
                    <div class="field"><label for="svc-name">Service name</label><div class="input-wrap">${icon('wrench')}<input id="svc-name" name="name" placeholder="e.g. Wheel Balancing" value="${esc(form.name || '')}" required></div></div>
                    <div class="field-grid two">
                        <div class="field"><label for="svc-category">Category</label><div class="input-wrap">${icon('grid')}<select id="svc-category" name="category">${CATEGORIES.map(cat => `<option value="${esc(cat)}" ${form.category === cat ? 'selected' : ''}>${esc(cat)}</option>`).join('')}</select></div></div>
                        <div class="field"><label for="svc-duration">Duration (minutes)</label><div class="input-wrap">${icon('clock')}<input id="svc-duration" name="duration" type="number" min="1" step="1" placeholder="45" value="${esc(form.duration || '')}" required></div></div>
                    </div>
                    <div class="field"><label for="svc-description">Description</label><textarea id="svc-description" name="description" rows="3" maxlength="600" placeholder="What is included and why it matters" required>${esc(form.description || '')}</textarea></div>
                    <div class="field-grid two">
                        <div class="field"><label for="svc-price">Price (EGP)</label><div class="input-wrap">${icon('dollar')}<input id="svc-price" name="price" type="number" min="0" step="1" placeholder="450" value="${esc(form.price || '')}" required></div></div>
                        <div class="field"><label>Availability</label><label class="toggle-row"><input type="checkbox" name="isAvailable" ${form.isAvailable !== 'false' ? 'checked' : ''}><span class="toggle-ui"></span><span>Visible & bookable</span></label></div>
                    </div>
                    ${modal.error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(modal.error)}</span></div>` : ''}
                    <div class="modal-actions">
                        <button type="button" class="btn btn-soft" data-action="close-modal" ${modal.busy ? 'disabled' : ''}>Cancel</button>
                        <button type="submit" class="btn btn-primary" ${modal.busy ? 'disabled' : ''}>${modal.busy ? '<span class="spinner"></span> Saving…' : `${icon('check')} ${editing ? 'Save changes' : 'Add service'}`}</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function openConfirm({ title, message, confirmLabel = 'Confirm', danger = false, action, payload = {}, iconName = 'alert' }) {
    state.accountMenu = false;
    state.notifOpen = false;
    state.modal = { type: 'confirm', title, message, confirmLabel, danger, action, payload, iconName, busy: false, error: '' };
    renderModal();
}

function renderConfirmModal() {
    const modal = state.modal;
    return `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="confirm-modal" role="dialog" aria-modal="true" aria-label="${esc(modal.title)}">
                <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog" ${modal.busy ? 'disabled' : ''}>${icon('x')}</button>
                <span class="confirm-icon ${modal.danger ? 'danger' : ''}">${icon(modal.iconName || 'alert')}</span>
                <h2>${esc(modal.title)}</h2>
                <p class="modal-sub">${esc(modal.message)}</p>
                ${modal.error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(modal.error)}</span></div>` : ''}
                <div class="modal-actions">
                    <button type="button" class="btn btn-soft" data-action="close-modal" ${modal.busy ? 'disabled' : ''}>Go back</button>
                    <button type="button" class="btn ${modal.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-action" ${modal.busy ? 'disabled' : ''}>${modal.busy ? '<span class="spinner"></span> Working…' : esc(modal.confirmLabel)}</button>
                </div>
            </div>
        </div>`;
}

function openReviewModal(bookingId) {
    const booking = state.bookings.find(item => String(item._id) === String(bookingId));
    if (!booking) return;
    state.modal = { type: 'review', bookingId, rating: 5, comment: '', error: '', busy: false };
    renderModal();
}

function renderReviewModal() {
    const modal = state.modal;
    const booking = state.bookings.find(item => String(item._id) === String(modal.bookingId));
    const serviceName = booking?.service?.name || 'your service';
    return `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="confirm-modal review-modal" role="dialog" aria-modal="true" aria-label="Rate your service">
                <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog" ${modal.busy ? 'disabled' : ''}>${icon('x')}</button>
                <span class="eyebrow">VERIFIED REVIEW</span>
                <h2>How was your ${esc(serviceName)}?</h2>
                <p class="modal-sub">Your feedback is published with your first name and helps other drivers choose with confidence.</p>
                <form data-form="review" novalidate>
                    <div class="field">
                        <label>Your rating</label>
                        <div class="star-picker" role="radiogroup" aria-label="Star rating">
                            ${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${modal.rating === n}" aria-label="${n} star${n === 1 ? '' : 's'}" class="star-pick ${n <= modal.rating ? 'is-on' : ''}" data-action="pick-star" data-star="${n}">${icon('star')}</button>`).join('')}
                            <span class="star-pick-label">${['Poor', 'Fair', 'Good', 'Very good', 'Excellent'][modal.rating - 1]}</span>
                        </div>
                    </div>
                    <div class="field">
                        <label for="review-comment">Your review <small>(optional)</small></label>
                        <textarea id="review-comment" name="comment" rows="4" maxlength="1000" placeholder="What went well? Anything we could improve?">${esc(modal.comment || '')}</textarea>
                    </div>
                    ${modal.error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(modal.error)}</span></div>` : ''}
                    <div class="modal-actions">
                        <button type="button" class="btn btn-soft" data-action="close-modal" ${modal.busy ? 'disabled' : ''}>Cancel</button>
                        <button type="submit" class="btn btn-primary" ${modal.busy ? 'disabled' : ''}>${modal.busy ? '<span class="spinner"></span> Publishing…' : `${icon('star')} Publish review`}</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function openNotesModal(bookingId) {
    const booking = state.bookings.find(item => String(item._id) === String(bookingId));
    if (!booking) return;
    state.modal = { type: 'notes', bookingId, notes: booking.notes || '', error: '', busy: false };
    renderModal();
}

function renderNotesModal() {
    const modal = state.modal;
    const booking = state.bookings.find(item => String(item._id) === String(modal.bookingId));
    return `
        <div class="modal-backdrop" data-backdrop="modal">
            <div class="confirm-modal review-modal" role="dialog" aria-modal="true" aria-label="Job notes">
                <button class="icon-btn modal-x" data-action="close-modal" aria-label="Close dialog" ${modal.busy ? 'disabled' : ''}>${icon('x')}</button>
                <span class="eyebrow">JOB NOTES</span>
                <h2>${esc(booking?.service?.name || 'Job')} · ${esc(booking?.customer?.fullName || 'Customer')}</h2>
                <p class="modal-sub">Record findings, parts used or checks completed. Notes are visible to the customer and the operations team.</p>
                <form data-form="notes" novalidate>
                    <div class="field">
                        <label for="job-notes">Work notes</label>
                        <textarea id="job-notes" name="notes" rows="5" maxlength="1200" placeholder="e.g. Replaced front brake pads, brake fluid at 3%, road tested — all good.">${esc(modal.notes || '')}</textarea>
                    </div>
                    ${modal.error ? `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(modal.error)}</span></div>` : ''}
                    <div class="modal-actions">
                        <button type="button" class="btn btn-soft" data-action="close-modal" ${modal.busy ? 'disabled' : ''}>Cancel</button>
                        <button type="submit" class="btn btn-primary" ${modal.busy ? 'disabled' : ''}>${modal.busy ? '<span class="spinner"></span> Saving…' : `${icon('check')} Save notes`}</button>
                    </div>
                </form>
            </div>
        </div>`;
}

function renderModal() {
    const root = $('#modal-root');
    if (!root) return;
    if (!state.modal) {
        root.innerHTML = '';
        document.body.classList.remove('modal-open');
        return;
    }
    const wasOpen = document.body.classList.contains('modal-open');
    if (state.modal.type === 'auth') renderAuthModal();
    else if (state.modal.type === 'delete-account') root.innerHTML = renderDeleteModal();
    else if (state.modal.type === 'service') root.innerHTML = renderServiceModal();
    else if (state.modal.type === 'confirm') root.innerHTML = renderConfirmModal();
    else if (state.modal.type === 'review') root.innerHTML = renderReviewModal();
    else if (state.modal.type === 'notes') root.innerHTML = renderNotesModal();
    document.body.classList.add('modal-open');

    // When a dialog first opens, move keyboard focus inside it. Re-renders while
    // typing, picking stars or showing a spinner leave the current focus alone.
    if (!wasOpen) {
        requestAnimationFrame(() => {
            if (!state.modal || state.modal.busy) return;
            const preferred = root.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])')
                || root.querySelector('.modal-actions .btn-soft')
                || root.querySelector('button:not([disabled])');
            preferred?.focus({ preventScroll: true });
        });
    }
}

// ---------------------------------------------------------------------
// APP SHELL
// ---------------------------------------------------------------------
function accountPopover(position) {
    const me = state.me;
    return `
        <div class="account-pop ${position}-pop" role="menu">
            <div class="pop-user">${avatar(me.fullName)}<div><strong>${esc(me.fullName)}</strong><span>${esc(me.email)}</span></div></div>
            <button role="menuitem" data-action="nav" data-tab="account">${icon('user')} Account settings</button>
            <button role="menuitem" data-action="nav" data-tab="notifications">${icon('bell')} Notifications ${state.notifications.unread ? `<span class="pop-badge">${state.notifications.unread}</span>` : ''}</button>
            <button role="menuitem" class="danger" data-action="open-delete-account">${icon('trash')} Delete account</button>
            <button role="menuitem" data-action="logout">${icon('logout')} Log out</button>
        </div>`;
}

function notifPopoverItem(item) {
    return `
        <button class="notif-item ${item.read ? '' : 'is-unread'}" data-action="open-notification" data-id="${esc(item._id)}">
            <span class="notif-type nt-${esc(item.type || 'system')}">${icon(notifIcon(item.type))}</span>
            <span class="notif-item-copy"><strong>${esc(item.title)}</strong><span>${esc(item.message)}</span><small>${esc(timeAgo(item.createdAt))}</small></span>
            ${item.read ? '' : '<i class="unread-dot"></i>'}
        </button>`;
}

function renderNotifPopover() {
    const items = state.notifications.items.slice(0, 5);
    return `
        <div class="notif-pop" role="dialog" aria-label="Recent notifications">
            <div class="pop-head">
                <div><strong>Notifications</strong><span>${state.notifications.unread ? `${state.notifications.unread} unread update${state.notifications.unread === 1 ? '' : 's'}` : 'You are all caught up'}</span></div>
                ${state.notifications.unread ? `<button class="text-btn" data-action="mark-all-read">${icon('check')} Mark all read</button>` : ''}
            </div>
            <div class="pop-list">
                ${items.length ? items.map(notifPopoverItem).join('') : `<div class="pop-empty">${icon('bell')}<span>No notifications yet</span></div>`}
            </div>
            <button class="pop-foot" data-action="nav" data-tab="notifications">View all notifications ${icon('arrow-right')}</button>
        </div>`;
}

function renderShell() {
    const me = state.me;
    const role = me.role;
    const nav = NAV[role] || NAV.Customer;
    const meta = PAGE_META[state.tab] || PAGE_META[defaultTabFor(role)];
    const unread = state.notifications.unread || 0;
    const unreadText = unread > 9 ? '9+' : String(unread);
    const aiLabel = state.chat.status.configured ? `Gemini · ${state.chat.status.model}` : 'Smart local mode · ready';

    return `
    <div class="app-shell ${state.mobileNav ? 'nav-open' : ''}">
        <button class="nav-scrim" data-action="close-mobile-nav" aria-label="Close navigation" tabindex="-1"></button>
        <aside class="sidebar" aria-label="Primary navigation">
            <div class="sidebar-head">
                <button class="brand brand-btn" data-action="nav" data-tab="${defaultTabFor(role)}" aria-label="Go to workspace home">
                    ${brandLogo()}
                    <span class="brand-text"><strong>NEW CARE</strong><span>Smart Workshop</span></span>
                </button>
                <button class="icon-btn sidebar-close" data-action="close-mobile-nav" aria-label="Close navigation">${icon('x')}</button>
            </div>

            <div class="side-role">
                <span class="side-role-icon">${icon(ROLE_META[role].icon)}</span>
                <div><strong>${role} workspace</strong><span>${esc(ROLE_META[role].tagline)}</span></div>
            </div>

            <nav class="side-nav">
                <span class="nav-label">Workspace</span>
                ${nav.map(([key, label, glyph]) => `
                    <button class="nav-item ${state.tab === key ? 'is-active' : ''}" data-action="nav" data-tab="${key}" ${state.tab === key ? 'aria-current="page"' : ''}>
                        ${icon(glyph)}<span>${esc(label)}</span>
                        ${key === 'notifications' && unread ? `<b class="nav-badge">${unreadText}</b>` : ''}
                    </button>`).join('')}
            </nav>

            <div class="side-spacer"></div>

            <button class="ai-launch" data-action="open-chat">
                <span class="ai-launch-icon">${icon('sparkles')}</span>
                <span class="ai-launch-copy"><strong>Ask New Care AI</strong><small>${esc(aiLabel)}</small></span>
                <span class="ai-launch-arrow">${icon('arrow-up-right')}</span>
            </button>

            <div class="sidebar-foot account-area">
                ${state.accountMenu === 'side' ? accountPopover('side') : ''}
                <button class="user-card" data-action="toggle-account-menu" data-source="side" aria-expanded="${state.accountMenu === 'side'}">
                    ${avatar(me.fullName)}
                    <span class="user-card-copy"><strong>${esc(me.fullName)}</strong><span>${esc(me.email)}</span></span>
                    ${icon('chevron-down', 'user-chevron')}
                </button>
            </div>
        </aside>

        <div class="app-main">
            <header class="topbar">
                <div class="topbar-left">
                    <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Open navigation">${icon('menu')}</button>
                    <div class="topbar-title"><h1>${esc(meta[0])}</h1><p>${esc(meta[1])}</p></div>
                </div>
                <div class="topbar-right">
                    <button class="btn btn-soft btn-sm ask-ai-top" data-action="open-chat">${icon('sparkles')} Ask AI</button>
                    <div class="notif-area">
                        <button class="icon-btn bell-btn ${state.notifOpen ? 'is-active' : ''}" data-action="toggle-notif" aria-label="Notifications${unread ? `, ${unread} unread` : ''}" aria-expanded="${state.notifOpen}">
                            ${icon('bell')}${unread ? `<span class="notif-badge">${unreadText}</span>` : ''}
                        </button>
                        ${state.notifOpen ? renderNotifPopover() : ''}
                    </div>
                    <div class="account-area top-account">
                        <button class="topbar-avatar" data-action="toggle-account-menu" data-source="top" aria-label="Account menu" aria-expanded="${state.accountMenu === 'top'}">${avatar(me.fullName, 'sm')}</button>
                        ${state.accountMenu === 'top' ? accountPopover('top') : ''}
                    </div>
                </div>
            </header>

            <main id="main-content" class="app-content" tabindex="-1">
                ${renderView()}
            </main>

            <footer class="app-footer">
                <span>© ${new Date().getFullYear()} New Care Car Repair Shop · Smart Workshop</span>
                <span>${role} access · ${icon('shield-check')} Role-based workspace</span>
            </footer>
        </div>
    </div>`;
}

// ---------------------------------------------------------------------
// AI CHATBOT (GEMINI + DATA-AWARE LOCAL FALLBACK)
// ---------------------------------------------------------------------
function initChatWelcome(force = false) {
    if (!state.me) return;
    if (force) state.chat.messages = [];
    if (state.chat.messages.length) return;
    const first = state.me.fullName.split(' ')[0];
    const intro = {
        Customer: 'I can recommend the right service, check your bookings and payments, or explain how ratings work.',
        Mechanic: 'I can summarize your assigned jobs, help with next steps, and share workshop information.',
        Manager: 'I can summarize pending confirmations, active jobs, payments and ratings so you can act quickly.',
        Admin: 'I can summarize pending confirmations, active jobs, payments and ratings so you can act quickly.'
    }[state.me.role];
    state.chat.messages.push({
        role: 'assistant',
        welcome: true,
        content: `Hi ${first}! I'm New Care AI, your workshop assistant. ${intro}`
    });
    state.chat.suggestions = state.me.role === 'Customer'
        ? ['Recommend a service for my car', 'Show my upcoming bookings', 'What payment methods do you accept?']
        : state.me.role === 'Mechanic'
            ? ['What jobs are assigned to me?', 'What are your opening hours?', 'How do I update job notes?']
            : ['Give me today’s operations summary', 'What needs confirmation?', 'Show pending payments'];
}

function formatChatText(text) {
    return esc(String(text || ''))
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .split('\n')
        .map(rawLine => {
            const line = rawLine.trim();
            if (!line) return '<span class="chat-gap"></span>';
            if (/^[•\-]\s+/.test(line)) return `<span class="chat-line chat-bullet">${line.replace(/^[•\-]\s+/, '')}</span>`;
            if (/^\d+\.\s+/.test(line)) return `<span class="chat-line chat-numbered">${line}</span>`;
            return `<span class="chat-line">${line}</span>`;
        }).join('');
}

function scrollChatToBottom() {
    requestAnimationFrame(() => {
        const box = $('#chat-messages');
        if (box) box.scrollTop = box.scrollHeight;
    });
}

function renderChat() {
    const root = $('#chat-root');
    if (!root) return;
    if (!state.me) {
        root.innerHTML = '';
        return;
    }
    initChatWelcome();
    const chat = state.chat;
    const statusLabel = chat.status.configured ? `Gemini · ${state.chat.status.model}` : 'Smart local mode';
    const statusTitle = chat.status.configured ? 'Connected to Google Gemini' : 'Gemini API key not configured — using the built-in data-aware engine';
    root.innerHTML = `
        <button class="chat-fab ${chat.open ? 'is-open' : ''}" data-action="open-chat" aria-label="Open New Care AI assistant">
            <span class="chat-fab-icon">${icon('sparkles')}</span>
            <span class="chat-fab-text">Ask New Care AI</span>
            <i class="chat-fab-dot"></i>
        </button>
        <section class="chat-panel ${chat.open ? 'is-open' : ''}" role="dialog" aria-label="New Care AI assistant" aria-hidden="${!chat.open}">
            <header class="chat-head">
                <div class="chat-identity">
                    <span class="chat-avatar">${icon('sparkles')}</span>
                    <div><strong>New Care AI</strong><span class="ai-status ${chat.status.configured ? 'online' : 'local'}" title="${esc(statusTitle)}"><i></i>${esc(statusLabel)}</span></div>
                </div>
                <div class="chat-head-actions">
                    <button class="icon-btn" data-action="clear-chat" title="Start a new chat" aria-label="Start a new chat">${icon('refresh')}</button>
                    <button class="icon-btn" data-action="close-chat" title="Close assistant" aria-label="Close assistant">${icon('x')}</button>
                </div>
            </header>
            <div class="chat-messages" id="chat-messages" aria-live="polite">
                ${chat.messages.map(msg => `
                    <div class="chat-msg ${msg.role} ${msg.isError ? 'is-error' : ''}">
                        ${msg.role === 'assistant' ? `<span class="chat-msg-avatar">${icon(msg.isError ? 'alert' : 'sparkles')}</span>` : ''}
                        <div class="chat-bubble">
                            ${formatChatText(msg.content)}
                            ${msg.source === 'gemini' ? `<span class="chat-source">${icon('sparkles')} Gemini</span>` : msg.source === 'local' ? `<span class="chat-source local">${icon('zap')} Workshop engine</span>` : ''}
                        </div>
                    </div>`).join('')}
                ${chat.loading ? `<div class="chat-msg assistant"><span class="chat-msg-avatar">${icon('sparkles')}</span><div class="chat-bubble typing"><i></i><i></i><i></i></div></div>` : ''}
            </div>
            ${!chat.loading && chat.suggestions.length ? `<div class="chat-suggestions">${chat.suggestions.slice(0, 3).map(text => `<button data-action="chat-suggestion" data-text="${esc(text)}">${esc(text)}</button>`).join('')}</div>` : ''}
            <form class="chat-form" data-form="chat" autocomplete="off">
                <input id="chat-input" name="message" value="${esc(chat.draft)}" placeholder="Ask about services, bookings, jobs or payments…" maxlength="1200" aria-label="Message New Care AI" ${chat.loading ? 'disabled' : ''}>
                <button type="submit" class="chat-send" aria-label="Send message" ${chat.loading ? 'disabled' : ''}>${icon('send')}</button>
            </form>
            <div class="chat-foot">${icon('shield')} Grounded in your live workshop data. Never share passwords.</div>
        </section>`;
    if (chat.open) scrollChatToBottom();
}

function openChat() {
    state.chat.open = true;
    state.accountMenu = false;
    state.notifOpen = false;
    initChatWelcome();
    render();      // closes popovers if they were open
    renderChat();
    setTimeout(() => { if (window.innerWidth > 700) $('#chat-input')?.focus(); }, 80);
}

function closeChat() {
    state.chat.open = false;
    renderChat();
}

async function sendChat(text) {
    const message = String(text ?? state.chat.draft ?? '').trim();
    if (!message || state.chat.loading) return;
    const history = state.chat.messages
        .filter(msg => !msg.welcome && !msg.isError)
        .slice(-8)
        .map(msg => ({ role: msg.role === 'user' ? 'user' : 'model', text: msg.content }));
    state.chat.messages.push({ role: 'user', content: message });
    state.chat.draft = '';
    state.chat.loading = true;
    state.chat.error = '';
    renderChat();
    try {
        const response = await api('/chat', { method: 'POST', body: JSON.stringify({ message, history }) });
        state.chat.messages.push({ role: 'assistant', content: response.reply || 'I could not generate a reply.', source: response.source });
        state.chat.suggestions = Array.isArray(response.suggestions) ? response.suggestions : [];
        if (response.source === 'local' && state.chat.status.configured) {
            // The request reached Gemini but it failed; reflect that cleanly in the status line.
        }
    } catch (error) {
        state.chat.error = error.message;
        state.chat.messages.push({
            role: 'assistant',
            isError: true,
            content: error.message || 'I could not reach the assistant right now. Please try again in a moment.'
        });
    } finally {
        state.chat.loading = false;
        renderChat();
        scrollChatToBottom();
        if (window.innerWidth > 700) $('#chat-input')?.focus();
    }
}

// ---------------------------------------------------------------------
// VIEW HELPERS
// ---------------------------------------------------------------------
function statusCounts(list) {
    const counts = { All: list.length };
    for (const status of STATUSES) counts[status] = 0;
    for (const item of list) {
        if (counts[item.status] !== undefined) counts[item.status] += 1;
    }
    return counts;
}

function filterChips(items, active, action, dataKey = 'filter', allLabel = 'All') {
    return items.map(item => {
        const value = Array.isArray(item) ? item[0] : item;
        const label = Array.isArray(item) ? item[1] : item;
        return `<button class="chip ${active === value ? 'is-active' : ''}" data-action="${action}" data-${dataKey}="${esc(value)}">${esc(label)}</button>`;
    }).join('');
}

function paymentForBooking(bookingId) {
    return state.payments.find(payment => getId(payment.booking) === String(bookingId));
}

function hasReview(bookingId) {
    return state.reviews.some(review => getId(review.booking) === String(bookingId));
}

function myReviews() {
    if (!state.me) return [];
    return state.reviews.filter(review => getId(review.customer) === String(state.me.id));
}

function timelineSteps(status) {
    if (status === 'Cancelled') {
        return `<div class="timeline timeline-cancelled"><span class="tl-cancel">${icon('ban')} Booking cancelled — the time slot was released</span></div>`;
    }
    const steps = ['Pending', 'Confirmed', 'In Progress', 'Completed'];
    const current = Math.max(0, steps.indexOf(status));
    return `<div class="timeline" aria-label="Booking progress: ${esc(status)}">
        ${steps.map((step, index) => `
            <div class="tl-step ${index < current ? 'is-done' : ''} ${index === current ? 'is-current' : ''}">
                <span class="tl-dot">${index < current ? icon('check') : index === current ? '<i></i>' : ''}</span>
                <span class="tl-label">${esc(step === 'In Progress' ? 'In progress' : step)}</span>
            </div>`).join('')}
    </div>`;
}

function serviceDetailList(service) {
    return `
        <div class="detail-rows">
            <div><span>${icon('grid')} Category</span><b>${esc(service.category)}</b></div>
            <div><span>${icon('clock')} Duration</span><b>${esc(service.duration)} minutes</b></div>
            <div><span>${icon('dollar')} Price</span><b>${money(service.price)}</b></div>
        </div>`;
}

// ---------------------------------------------------------------------
// CUSTOMER HOME
// ---------------------------------------------------------------------
function recommendationCard(item, index) {
    const service = item.service || {};
    const stats = serviceStats(service._id);
    return `
        <article class="rec-card">
            <div class="rec-top">
                <span class="rec-rank">0${index + 1}</span>
                <span class="rec-label">${icon('sparkles')} ${esc(item.label || 'Smart pick')}</span>
            </div>
            <div class="rec-service">
                <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                <div><strong>${esc(service.name || 'Service')}</strong><span>${esc(service.category || '')} · ${esc(service.duration || 0)} min</span></div>
            </div>
            <p class="rec-reason">${esc(item.reason || '')}</p>
            <div class="rec-meta">
                <span>${stars(item.rating?.average || stats.avg)} <b>${(item.rating?.count || stats.count) ? Number(item.rating?.average || stats.avg).toFixed(1) : 'New'}</b></span>
                <b class="rec-price">${money(service.price)}</b>
            </div>
            <button class="btn btn-primary btn-block" data-action="book-service" data-id="${esc(service._id)}">Book this service ${icon('arrow-right')}</button>
        </article>`;
}

function viewCustomerHome() {
    const me = state.me;
    const first = me.fullName.split(' ')[0];
    const upcoming = state.bookings
        .filter(booking => ['Pending', 'Confirmed', 'In Progress'].includes(booking.status))
        .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate) || a.appointmentTime.localeCompare(b.appointmentTime));
    const completed = state.bookings.filter(booking => booking.status === 'Completed');
    const next = upcoming[0];
    const paidTotal = state.payments.filter(p => p.paymentStatus === 'Paid').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pendingTotal = state.payments.filter(p => p.paymentStatus === 'Pending').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const reviewsWritten = myReviews().length;
    const awaitingReview = completed.filter(booking => !hasReview(booking._id)).length;

    const nextCard = next ? `
        <div class="next-booking-card">
            <div class="next-date">
                <span>${new Date(next.appointmentDate).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).toUpperCase()}</span>
                <strong>${new Date(next.appointmentDate).toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'UTC' })}</strong>
                <small>${esc(next.appointmentTime)}</small>
            </div>
            <div class="next-info">
                <div class="next-info-top"><span class="eyebrow">UP NEXT</span>${tag(next.status)}</div>
                <h3>${esc(next.service?.name || 'Service')}</h3>
                <div class="next-meta">
                    <span>${icon('clock')} ${esc(next.service?.duration || 0)} min</span>
                    <span>${icon('wrench')} ${next.mechanic?.fullName ? `Mechanic: ${esc(next.mechanic.fullName)}` : 'Mechanic to be assigned'}</span>
                    <span>${icon('receipt')} ${money(next.totalPrice)}</span>
                </div>
                ${timelineSteps(next.status)}
            </div>
            <div class="next-actions">
                <button class="btn btn-soft" data-action="nav" data-tab="bookings">Manage booking ${icon('arrow-right')}</button>
            </div>
        </div>` : `
        <div class="next-booking-card is-empty">
            <div class="next-info">
                <span class="eyebrow">NO UPCOMING VISIT</span>
                <h3>Your car deserves its next check-up.</h3>
                <p>Pick a service, choose a time that suits you and we’ll confirm your slot shortly.</p>
                <button class="btn btn-primary" data-action="nav" data-tab="services">Browse services ${icon('arrow-right')}</button>
            </div>
        </div>`;

    return `
        <div class="page-stack">
            <section class="welcome-band">
                <div class="welcome-copy">
                    <span class="eyebrow"><i class="pulse-dot"></i> ${greetingForNow().toUpperCase()}, ${esc(first.toUpperCase())}</span>
                    <h2>Here’s what’s happening with your car care.</h2>
                    <p>${upcoming.length ? `You have ${upcoming.length} upcoming appointment${upcoming.length === 1 ? '' : 's'}${awaitingReview ? ` and ${awaitingReview} completed service${awaitingReview === 1 ? '' : 's'} waiting for your rating` : ''}.` : 'Book your next service and track every step from request to completion.'}</p>
                </div>
                <div class="welcome-actions">
                    <button class="btn btn-primary" data-action="nav" data-tab="services">${icon('plus')} Book a service</button>
                    <button class="btn btn-glass" data-action="open-chat">${icon('sparkles')} Ask New Care AI</button>
                </div>
            </section>

            <section class="stat-grid four">
                <div class="stat-card"><span class="stat-icon cyan">${icon('calendar')}</span><div><span>Upcoming visits</span><strong>${upcoming.length}</strong><small>${next ? `Next: ${fmtDate(next.appointmentDate, { year: undefined })}` : 'Nothing scheduled'}</small></div></div>
                <div class="stat-card"><span class="stat-icon green">${icon('check-circle')}</span><div><span>Completed services</span><strong>${completed.length}</strong><small>${awaitingReview ? `${awaitingReview} awaiting your review` : 'All reviewed'}</small></div></div>
                <div class="stat-card"><span class="stat-icon violet">${icon('credit-card')}</span><div><span>Paid to date</span><strong>${money(paidTotal)}</strong><small>${pendingTotal ? `${money(pendingTotal)} pending` : 'No pending payments'}</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('star')}</span><div><span>Reviews written</span><strong>${reviewsWritten}</strong><small>Thanks for the feedback</small></div></div>
            </section>

            <div class="home-grid">
                <div class="home-main">
                    ${nextCard}

                    <section class="panel">
                        <div class="panel-head">
                            <div><span class="eyebrow">AI-SCORED FOR YOU</span><h3>Recommended next steps</h3><p class="panel-sub">Matched to your service history, verified ratings and workshop demand.</p></div>
                            <button class="btn btn-soft btn-sm" data-action="refresh-recs" ${state.refreshRecsLoading ? 'disabled' : ''}>${state.refreshRecsLoading ? '<span class="spinner"></span> Updating…' : `${icon('refresh')} Refresh`}</button>
                        </div>
                        ${state.recommendations.length
                            ? `<div class="rec-grid">${state.recommendations.slice(0, 3).map(recommendationCard).join('')}</div>`
                            : emptyState('sparkles', 'Picks are on the way', 'Recommendations appear once services are available.', `<button class="btn btn-soft" data-action="nav" data-tab="services">Browse services</button>`)}
                    </section>

                    <section class="panel">
                        <div class="panel-head">
                            <div><h3>Recent activity</h3><p class="panel-sub">Latest updates on your bookings, payments and reviews.</p></div>
                            <button class="text-link" data-action="nav" data-tab="notifications">View all ${icon('arrow-right')}</button>
                        </div>
                        ${state.notifications.items.length
                            ? `<div class="activity-list">${state.notifications.items.slice(0, 5).map(item => `
                                <button class="activity-row ${item.read ? '' : 'is-unread'}" data-action="open-notification" data-id="${esc(item._id)}">
                                    <span class="notif-type nt-${esc(item.type || 'system')}">${icon(notifIcon(item.type))}</span>
                                    <span class="activity-copy"><strong>${esc(item.title)}</strong><span>${esc(item.message)}</span></span>
                                    <small>${esc(timeAgo(item.createdAt))}</small>
                                </button>`).join('')}</div>`
                            : emptyState('bell', 'No activity yet', 'Updates about your bookings and payments will show up here.')}
                    </section>
                </div>

                <aside class="home-side">
                    <section class="panel quick-panel">
                        <h3>Quick actions</h3>
                        <div class="quick-list">
                            <button data-action="nav" data-tab="services"><span class="q-icon">${icon('wrench')}</span><span><strong>Book a service</strong><small>Choose a service and time slot</small></span>${icon('chevron-right')}</button>
                            <button data-action="nav" data-tab="bookings"><span class="q-icon">${icon('calendar')}</span><span><strong>My bookings</strong><small>Track status and cancel if needed</small></span>${icon('chevron-right')}</button>
                            <button data-action="nav" data-tab="payments"><span class="q-icon">${icon('receipt')}</span><span><strong>Payments</strong><small>Receipts and verification status</small></span>${icon('chevron-right')}</button>
                            <button data-action="nav" data-tab="reviews"><span class="q-icon">${icon('star')}</span><span><strong>Rate a service</strong><small>${awaitingReview ? `${awaitingReview} service${awaitingReview === 1 ? '' : 's'} awaiting feedback` : 'Share your experience'}</small></span>${icon('chevron-right')}</button>
                            <button data-action="open-chat"><span class="q-icon ai">${icon('sparkles')}</span><span><strong>Ask New Care AI</strong><small>${state.chat.status.configured ? `Gemini · ${esc(state.chat.status.model)}` : 'Built-in workshop assistant'}</small></span>${icon('chevron-right')}</button>
                        </div>
                    </section>

                    <section class="panel ai-promo">
                        <div class="ai-promo-glow"></div>
                        <span class="ai-promo-icon">${icon('sparkles')}</span>
                        <h3>Not sure what your car needs?</h3>
                        <p>Describe a symptom or ask for a recommendation — New Care AI checks your history and our live service menu.</p>
                        <div class="ai-promo-chips">
                            <button data-action="open-chat" data-prompt="Recommend a service for my car">Recommend a service</button>
                            <button data-action="open-chat" data-prompt="Show my upcoming bookings">My upcoming bookings</button>
                        </div>
                    </section>

                    <section class="panel mini-rating">
                        <div class="mini-rating-head"><div><span class="eyebrow">WORKSHOP RATING</span><strong>${summarizeReviews(state.reviews).count ? summarizeReviews(state.reviews).avg.toFixed(1) : '—'}<i>/5</i></strong></div>${stars(summarizeReviews(state.reviews).avg)}</div>
                        <p>${summarizeReviews(state.reviews).count ? `Based on ${summarizeReviews(state.reviews).count} verified customer reviews.` : 'Be the first to review a completed service.'}</p>
                        <button class="text-link" data-action="nav" data-tab="reviews">See all ratings ${icon('arrow-right')}</button>
                    </section>
                </aside>
            </div>
        </div>`;
}

// ---------------------------------------------------------------------
// SERVICES
// ---------------------------------------------------------------------
function serviceCard(service) {
    const role = state.me.role;
    const stats = state.reviews.length ? serviceStats(service._id) : null;
    const unavailable = service.isAvailable === false;
    let actions = '';
    if (role === 'Customer') {
        actions = unavailable
            ? `<span class="unavailable-note">${icon('ban')} Temporarily unavailable</span>`
            : `<button class="btn btn-primary btn-sm" data-action="book-service" data-id="${esc(service._id)}">Book service ${icon('arrow-right')}</button>`;
    } else if (['Admin', 'Manager'].includes(role)) {
        actions = `
            <div class="card-actions">
                <button class="btn btn-soft btn-sm" data-action="edit-service" data-id="${esc(service._id)}">${icon('edit')} Edit</button>
                <button class="btn btn-soft btn-sm" data-action="toggle-service" data-id="${esc(service._id)}" data-available="${unavailable ? 'true' : 'false'}">${icon(unavailable ? 'eye' : 'eye-off')} ${unavailable ? 'Activate' : 'Hide'}</button>
                <button class="icon-btn danger-hover" data-action="delete-service" data-id="${esc(service._id)}" title="Delete service" aria-label="Delete service">${icon('trash')}</button>
            </div>`;
    } else {
        actions = `<span class="readonly-pill">${icon('lock')} Catalog managed by Admin & Manager</span>`;
    }
    return `
        <article class="service-card ${categoryClass(service.category)} ${unavailable ? 'is-hidden-service' : ''}">
            <div class="service-card-top">
                <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                <span class="cat-label">${esc(service.category)}</span>
            </div>
            <h3>${esc(service.name)} ${unavailable ? '<span class="hidden-tag">Hidden</span>' : ''}</h3>
            <p>${esc(service.description)}</p>
            <div class="service-card-foot">
                <div class="price-stack">
                    <strong>${money(service.price)}</strong>
                    <span>${icon('clock')} ${esc(service.duration)} min${stats && stats.count ? ` · ${stats.avg.toFixed(1)} ${icon('star', 'fill')} (${stats.count})` : ''}</span>
                </div>
                ${actions}
            </div>
        </article>`;
}

function viewServices() {
    const role = state.me.role;
    const all = state.services.length ? state.services : [];
    const categories = ['All', ...CATEGORIES.filter(category => all.some(service => service.category === category))];
    const list = state.serviceFilter === 'All' ? all : all.filter(service => service.category === state.serviceFilter);
    const sub = {
        Customer: 'Pick a service to see available time slots and book in under a minute.',
        Mechanic: 'Reference catalog of services, durations and prices.',
        Manager: 'Add, edit, hide or remove services. Changes go live instantly.',
        Admin: 'Add, edit, hide or remove services. Changes go live instantly.'
    }[role];
    return `
        <div class="page-stack">
            <div class="page-toolbar">
                <div>
                    <span class="eyebrow">SERVICE MENU</span>
                    <h2>${all.length} services across ${new Set(all.map(s => s.category)).size || 0} categories</h2>
                    <p class="panel-sub">${sub}</p>
                </div>
                ${['Admin', 'Manager'].includes(role) ? `<button class="btn btn-primary" data-action="add-service">${icon('plus')} Add service</button>` : ''}
            </div>
            <div class="chip-row">
                ${filterChips(categories.map(category => [category, `${category}${category === 'All' ? ` (${all.length})` : ''}`]), state.serviceFilter, 'service-filter')}
            </div>
            ${list.length
                ? `<div class="services-grid">${list.map(serviceCard).join('')}</div>`
                : emptyState('wrench', 'No services yet', ['Admin', 'Manager'].includes(role) ? 'Add your first service to open bookings.' : 'Check back shortly — our team is updating the catalog.', ['Admin', 'Manager'].includes(role) ? `<button class="btn btn-primary" data-action="add-service">${icon('plus')} Add service</button>` : '')}
            ${role === 'Customer' ? `<div class="info-strip">${icon('info')} <span>Prices are in Egyptian Pounds (EGP). New bookings start as <b>Pending</b> until the workshop confirms them. Electronic payments are verified manually.</span></div>` : ''}
        </div>`;
}

// ---------------------------------------------------------------------
// BOOK SERVICE (CUSTOMER)
// ---------------------------------------------------------------------
function slotInfo(time, service) {
    const duration = Number(service?.duration || 60);
    const start = minutesFromTime(time);
    const end = start + duration;
    const occupied = (state.booking.slots || []).some(slot => {
        const slotStart = minutesFromTime(slot.time);
        const slotEnd = slotStart + Number(slot.duration || 0);
        return start < slotEnd && slotStart < end;
    });
    let past = false;
    if (state.booking.date === getToday()) {
        const now = new Date();
        past = start <= now.getHours() * 60 + now.getMinutes();
    }
    // Opening hours: Sat–Thu 9:00 AM–8:00 PM, Fri 1:00–8:00 PM; the job must finish by 8:00 PM.
    const day = new Date(`${state.booking.date}T00:00:00`).getDay();
    const opensAt = day === 5 ? 13 * 60 : 9 * 60;
    const closedEarly = start < opensAt;
    const endsLate = end > 20 * 60;
    return { occupied, past, closedEarly, endsLate, disabled: occupied || past || closedEarly || endsLate };
}

function slotsBlock(service) {
    const booking = state.booking;
    if (!booking.date) {
        return `<div class="slot-placeholder">${icon('calendar')}<span>Choose a date to see open time slots.</span></div>`;
    }
    if (booking.slotsLoading) {
        return `<div class="slot-placeholder"><span class="spinner dark"></span><span>Checking live availability…</span></div>`;
    }
    if (booking.slotsError) {
        return `<div class="form-alert" role="alert">${icon('alert')}<span>${esc(booking.slotsError)}</span></div>`;
    }
    return `<div class="slot-grid">
        ${SLOT_TIMES.map(time => {
            const info = slotInfo(time, service);
            const selected = booking.time === time;
            const label = info.occupied ? 'Booked'
                : info.past ? 'Passed'
                    : info.closedEarly ? 'Opens 1 PM'
                        : info.endsLate ? 'Too late'
                            : '';
            return `<button type="button" class="slot-btn ${selected ? 'is-active' : ''}" data-action="pick-slot" data-time="${time}" ${info.disabled ? 'disabled' : ''}>
                <span>${time}</span>${label ? `<small>${label}</small>` : ''}
            </button>`;
        }).join('')}
    </div>
    <p class="field-hint">${icon('info')} Open Sat–Thu 9:00 AM–8:00 PM, Fri 1:00–8:00 PM. Jobs must finish by 8:00 PM; overlapping bookings are blocked automatically.</p>`;
}

function viewBook() {
    if (state.me.role !== 'Customer') {
        return emptyState('lock', 'Customer-only booking', 'Only customer accounts can create bookings. Switch to a customer account to book a service.');
    }
    const services = publicServices();
    if (!services.length) {
        return emptyState('wrench', 'No services available', 'Please check back shortly once the catalog is ready.');
    }
    if (!state.booking.serviceId || !services.some(service => String(service._id) === String(state.booking.serviceId))) {
        state.booking.serviceId = String(services[0]._id);
    }
    const service = services.find(item => String(item._id) === String(state.booking.serviceId)) || services[0];
    const stats = state.reviews.length ? serviceStats(service._id) : null;

    return `
        <div class="book-layout">
            <div class="book-main">
                <div class="info-strip">${icon('shield-check')} <span>Booking takes under a minute. Your slot is reserved as soon as you submit and confirmed by our team shortly after.</span></div>
                <form class="book-form" data-form="booking" novalidate>
                    <section class="panel book-step">
                        <div class="step-head"><span class="step-num">1</span><div><h3>Choose your service</h3><p class="panel-sub">Prices are final — no hidden workshop fees.</p></div></div>
                        <div class="field">
                            <label for="book-service">Service</label>
                            <div class="input-wrap">${icon('wrench')}
                                <select id="book-service" name="serviceId">
                                    ${services.map(item => `<option value="${esc(item._id)}" ${String(item._id) === String(service._id) ? 'selected' : ''}>${esc(item.name)} — ${money(item.price)} · ${esc(item.duration)} min</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </section>

                    <section class="panel book-step">
                        <div class="step-head"><span class="step-num">2</span><div><h3>Pick a date & time</h3><p class="panel-sub">Open Saturday–Thursday 9:00 AM–8:00 PM and Friday 1:00–8:00 PM.</p></div></div>
                        <div class="field">
                            <label for="book-date">Appointment date</label>
                            <div class="input-wrap">${icon('calendar')}<input id="book-date" name="date" type="date" min="${getToday()}" value="${esc(state.booking.date)}" required></div>
                        </div>
                        <div class="field">
                            <label>Available start times</label>
                            ${slotsBlock(service)}
                        </div>
                    </section>

                    <section class="panel book-step">
                        <div class="step-head"><span class="step-num">3</span><div><h3>Payment method</h3><p class="panel-sub">Choose how you’ll settle the invoice after the service.</p></div></div>
                        <div class="pay-methods">
                            ${['Cash', 'InstaPay', 'Vodafone Cash'].map(method => `
                                <label class="pay-method">
                                    <input type="radio" name="paymentMethod" value="${method}" ${(state.booking.paymentMethod || 'Cash') === method ? 'checked' : ''}>
                                    <span class="pay-method-ui">
                                        <span class="pay-method-icon">${icon(paymentMethodIcon(method))}</span>
                                        <span><strong>${esc(paymentMethodLabel(method))}</strong><small>${method === 'Cash' ? 'Pay at the workshop after service.' : 'Transfer now or at pickup — the team verifies manually.'}</small></span>
                                        <i class="radio-dot"></i>
                                    </span>
                                </label>`).join('')}
                        </div>
                        <div class="form-alert soft">${icon('info')}<span>Electronic payments (InstaPay, Vodafone Cash) stay <b>Pending</b> until a manager verifies them. Cancelling a booking voids any pending payment.</span></div>
                    </section>

                    <div class="book-submit-row">
                        <button type="button" class="btn btn-soft" data-action="nav" data-tab="services">Back to services</button>
                        <button type="submit" class="btn btn-primary btn-lg">${icon('calendar')} Confirm booking request</button>
                    </div>
                </form>
            </div>

            <aside class="book-side">
                <div class="panel booking-summary">
                    <span class="eyebrow">BOOKING SUMMARY</span>
                    <div class="summary-service">
                        <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                        <div><strong>${esc(service.name)}</strong><span>${esc(service.category)}</span></div>
                    </div>
                    <p class="summary-desc">${esc(service.description)}</p>
                    ${serviceDetailList(service)}
                    <div class="summary-dynamic">
                        <div><span>${icon('calendar')} Date</span><b>${state.booking.date ? fmtDate(state.booking.date) : 'Not selected'}</b></div>
                        <div><span>${icon('clock')} Time</span><b>${state.booking.time ? esc(state.booking.time) : 'Not selected'}</b></div>
                        <div><span>${icon('credit-card')} Payment</span><b>${esc(state.booking.paymentMethod || 'Cash')}</b></div>
                    </div>
                    <div class="summary-total"><span>Total due after service</span><strong>${money(service.price)}</strong></div>
                    ${stats && stats.count ? `<div class="summary-rating">${stars(stats.avg)}<span>${stats.avg.toFixed(1)} from ${stats.count} verified review${stats.count === 1 ? '' : 's'}</span></div>` : ''}
                </div>
                <div class="panel summary-next">
                    <h4>What happens next</h4>
                    <ol>
                        <li><b>1</b><span>You submit the request — the slot is held as Pending.</span></li>
                        <li><b>2</b><span>The workshop confirms and assigns a mechanic.</span></li>
                        <li><b>3</b><span>Track progress in My bookings and rate the service when complete.</span></li>
                    </ol>
                </div>
            </aside>
        </div>`;
}

// ---------------------------------------------------------------------
// CUSTOMER BOOKINGS
// ---------------------------------------------------------------------
function customerBookingCard(booking) {
    const service = booking.service || {};
    const payment = paymentForBooking(booking._id);
    const reviewed = hasReview(booking._id);
    const canCancel = ['Pending', 'Confirmed'].includes(booking.status);
    const canReview = booking.status === 'Completed' && !reviewed;
    return `
        <article class="booking-card">
            <div class="booking-card-head">
                <div class="booking-service">
                    <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                    <div><h3>${esc(service.name || 'Service')}</h3><span>${esc(service.category || 'Workshop service')} · ${esc(service.duration || 0)} min</span></div>
                </div>
                ${tag(booking.status)}
            </div>
            <div class="booking-facts">
                <div><span>${icon('calendar')} Date</span><b>${fmtDate(booking.appointmentDate)}</b></div>
                <div><span>${icon('clock')} Time</span><b>${esc(booking.appointmentTime)}</b></div>
                <div><span>${icon('wrench')} Mechanic</span><b>${booking.mechanic?.fullName ? esc(booking.mechanic.fullName) : 'To be assigned'}</b></div>
                <div><span>${icon('receipt')} Total</span><b>${money(booking.totalPrice)}</b></div>
                <div><span>${icon('credit-card')} Payment</span><b>${payment ? `${esc(payment.paymentMethod)} · ${esc(payment.paymentStatus)}` : 'Not recorded'}</b></div>
            </div>
            ${timelineSteps(booking.status)}
            ${booking.notes ? `<div class="notes-box"><span>${icon('edit')} Workshop notes</span><p>${esc(booking.notes)}</p></div>` : ''}
            <div class="booking-card-foot">
                <span class="booking-ref">Ref: ${esc(String(booking._id).slice(-8).toUpperCase())}</span>
                <div class="card-actions">
                    ${canReview ? `<button class="btn btn-primary btn-sm" data-action="write-review" data-id="${esc(booking._id)}">${icon('star')} Rate this service</button>` : ''}
                    ${booking.status === 'Completed' && reviewed ? `<span class="done-pill">${icon('check-circle')} Reviewed</span>` : ''}
                    ${canCancel ? `<button class="btn btn-danger-soft btn-sm" data-action="cancel-booking" data-id="${esc(booking._id)}">${icon('x')} Cancel booking</button>` : ''}
                    ${['Completed', 'Cancelled'].includes(booking.status) ? `<button class="btn btn-soft btn-sm" data-action="book-service" data-id="${esc(service._id || '')}" ${service._id ? '' : 'disabled'}>${icon('refresh')} Book again</button>` : ''}
                </div>
            </div>
        </article>`;
}

function viewCustomerBookings() {
    const counts = statusCounts(state.bookings);
    const filter = state.bookingFilter;
    const sorted = [...state.bookings].sort((a, b) => {
        const aActive = ['Pending', 'Confirmed', 'In Progress'].includes(a.status);
        const bActive = ['Pending', 'Confirmed', 'In Progress'].includes(b.status);
        if (aActive !== bActive) return aActive ? -1 : 1;
        const diff = new Date(a.appointmentDate) - new Date(b.appointmentDate) || a.appointmentTime.localeCompare(b.appointmentTime);
        return aActive ? diff : -diff;
    });
    const filtered = filter === 'All' ? sorted : sorted.filter(booking => booking.status === filter);
    const active = filtered.filter(booking => ['Pending', 'Confirmed', 'In Progress'].includes(booking.status));
    const history = filtered.filter(booking => ['Completed', 'Cancelled'].includes(booking.status));

    return `
        <div class="page-stack">
            <div class="page-toolbar">
                <div>
                    <span class="eyebrow">MY BOOKINGS</span>
                    <h2>${state.bookings.length} booking${state.bookings.length === 1 ? '' : 's'} in your history</h2>
                    <p class="panel-sub">Track status, see your assigned mechanic and cancel upcoming visits when plans change.</p>
                </div>
                <button class="btn btn-primary" data-action="nav" data-tab="services">${icon('plus')} New booking</button>
            </div>
            <div class="chip-row">
                ${filterChips(['All', ...STATUSES].map(status => [status, `${status} (${counts[status] || 0})`]), filter, 'booking-filter')}
            </div>
            ${!filtered.length
                ? emptyState('calendar', filter === 'All' ? 'No bookings yet' : `No ${filter.toLowerCase()} bookings`, filter === 'All' ? 'Choose a service and reserve your first slot — it only takes a minute.' : 'Try another status filter to see more of your history.', filter === 'All' ? `<button class="btn btn-primary" data-action="nav" data-tab="services">${icon('wrench')} Browse services</button>` : '')
                : `
                ${active.length ? `<section class="list-section"><h3 class="list-heading"><i class="pulse-dot"></i> Active & upcoming <span>${active.length}</span></h3><div class="booking-list">${active.map(customerBookingCard).join('')}</div></section>` : ''}
                ${history.length ? `<section class="list-section"><h3 class="list-heading">History <span>${history.length}</span></h3><div class="booking-list">${history.map(customerBookingCard).join('')}</div></section>` : ''}`}
        </div>`;
}

// ---------------------------------------------------------------------
// OPS BOOKINGS (MANAGER / ADMIN)
// ---------------------------------------------------------------------
function mechanicSelect(booking) {
    const current = booking.mechanic?._id || booking.mechanic || '';
    return `<select class="inline-select" data-change="assign-mechanic" data-id="${esc(booking._id)}" aria-label="Assign mechanic for ${esc(booking.customer?.fullName || 'customer')}">
        <option value="">Unassigned</option>
        ${state.mechanics.map(mechanic => `<option value="${esc(mechanic._id)}" ${String(mechanic._id) === String(current) ? 'selected' : ''}>${esc(mechanic.fullName)} · ${mechanic.activeJobs} active</option>`).join('')}
    </select>`;
}

function opsBookingCard(booking) {
    const service = booking.service || {};
    const payment = paymentForBooking(booking._id);
    const terminal = ['Completed', 'Cancelled'].includes(booking.status);
    const nextStatuses = TRANSITIONS[booking.status] || [];
    return `
        <article class="ops-booking-card ${['Completed', 'Cancelled'].includes(booking.status) ? 'is-terminal' : ''}">
            <div class="ops-booking-main">
                <div class="ops-booking-top">
                    <div class="person">${avatar(booking.customer?.fullName || 'Customer')}<div><strong>${esc(booking.customer?.fullName || 'Customer')}</strong><span>${esc(booking.customer?.email || '')}</span></div></div>
                    ${tag(booking.status)}
                </div>
                <div class="ops-service-line">
                    <span class="service-icon sm ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                    <div><strong>${esc(service.name || 'Service')}</strong><span>${fmtDate(booking.appointmentDate)} at ${esc(booking.appointmentTime)} · ${esc(service.duration || 0)} min</span></div>
                    <b>${money(booking.totalPrice)}</b>
                </div>
                <div class="ops-detail-row">
                    <span class="ops-detail">${icon('phone')} ${esc(booking.customer?.phone || 'No phone')}</span>
                    <span class="ops-detail">${icon('credit-card')} ${payment ? `${esc(payment.paymentMethod)} · ${esc(payment.paymentStatus)}` : 'No payment record'}</span>
                    <span class="ops-detail">${icon('wrench')} ${booking.mechanic?.fullName ? esc(booking.mechanic.fullName) : 'No mechanic assigned'}</span>
                </div>
                ${booking.notes ? `<div class="notes-box"><span>${icon('edit')} Notes</span><p>${esc(booking.notes)}</p></div>` : ''}
            </div>
            <div class="ops-booking-side">
                <div class="assign-block">
                    <label>Assigned mechanic</label>
                    ${terminal ? `<span class="assigned-static">${booking.mechanic?.fullName ? esc(booking.mechanic.fullName) : 'None'}</span>` : mechanicSelect(booking)}
                </div>
                ${!terminal ? `<div class="ops-actions">
                    ${nextStatuses.map(status => {
                        const cls = status === 'Cancelled' ? 'btn btn-danger-soft btn-sm' : status === 'Completed' ? 'btn btn-primary btn-sm' : 'btn btn-soft btn-sm';
                        const glyph = status === 'Confirmed' ? 'check' : status === 'Cancelled' ? 'x' : status === 'Completed' ? 'check-circle' : 'play';
                        return `<button class="${cls}" data-action="ops-set-status" data-id="${esc(booking._id)}" data-status="${status}">${icon(glyph)} ${status === 'In Progress' ? 'Start job' : status}</button>`;
                    }).join('')}
                </div>` : ''}
            </div>
        </article>`;
}

function viewOpsBookings() {
    const counts = statusCounts(state.bookings);
    const filter = state.opsBookingFilter;
    const filtered = filter === 'All' ? state.bookings : state.bookings.filter(booking => booking.status === filter);
    const pendingCount = counts.Pending || 0;
    return `
        <div class="page-stack">
            <div class="page-toolbar">
                <div>
                    <span class="eyebrow">BOOKING OPERATIONS</span>
                    <h2>${state.bookings.length} bookings · ${pendingCount} awaiting confirmation</h2>
                    <p class="panel-sub">Confirm requests, assign mechanics and move jobs through the pipeline. Customers and mechanics are notified automatically.</p>
                </div>
                <button class="btn btn-soft" data-action="ops-filter" data-filter="Pending">${icon('alert')} Show pending (${pendingCount})</button>
            </div>
            <div class="chip-row">
                ${filterChips(['All', ...STATUSES].map(status => [status, `${status} (${counts[status] || 0})`]), filter, 'ops-booking-filter')}
            </div>
            ${filtered.length
                ? `<div class="ops-booking-list">${filtered.map(opsBookingCard).join('')}</div>`
                : emptyState('calendar', filter === 'All' ? 'No bookings yet' : `No ${filter.toLowerCase()} bookings`, 'Bookings will appear here as customers reserve services.')}
        </div>`;
}

// ---------------------------------------------------------------------
// MECHANIC JOBS
// ---------------------------------------------------------------------
function jobCard(booking) {
    const service = booking.service || {};
    const customer = booking.customer || {};
    const isActive = ['Confirmed', 'In Progress'].includes(booking.status);
    const canStart = booking.status === 'Confirmed';
    const canComplete = booking.status === 'In Progress';
    return `
        <article class="job-card ${isActive ? 'is-active-job' : ''}">
            <div class="job-card-head">
                <div class="booking-service">
                    <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                    <div><h3>${esc(service.name || 'Job')}</h3><span>${esc(service.category || 'Workshop service')} · ${esc(service.duration || 0)} min</span></div>
                </div>
                ${tag(booking.status)}
            </div>
            <div class="job-client">
                <div class="person">${avatar(customer.fullName || 'Customer')}<div><strong>${esc(customer.fullName || 'Customer')}</strong><span>${esc(customer.email || '')}</span></div></div>
                ${customer.phone ? `<a class="btn btn-soft btn-sm" href="tel:${esc(customer.phone.replace(/\s+/g, ''))}">${icon('phone')} ${esc(customer.phone)}</a>` : ''}
            </div>
            <div class="booking-facts compact">
                <div><span>${icon('calendar')} Date</span><b>${fmtDate(booking.appointmentDate)}</b></div>
                <div><span>${icon('clock')} Start</span><b>${esc(booking.appointmentTime)}</b></div>
                <div><span>${icon('clock')} Duration</span><b>${esc(service.duration || 0)} min</b></div>
                <div><span>${icon('receipt')} Job value</span><b>${money(booking.totalPrice)}</b></div>
            </div>
            <div class="notes-box ${booking.notes ? '' : 'is-empty-notes'}">
                <span>${icon('edit')} Job notes</span>
                <p>${booking.notes ? esc(booking.notes) : 'No notes yet. Add findings, parts used or checks completed.'}</p>
            </div>
            <div class="booking-card-foot">
                <span class="booking-ref">Ref: ${esc(String(booking._id).slice(-8).toUpperCase())}</span>
                <div class="card-actions">
                    <button class="btn btn-soft btn-sm" data-action="open-notes" data-id="${esc(booking._id)}">${icon('edit')} ${booking.notes ? 'Edit notes' : 'Add notes'}</button>
                    ${canStart ? `<button class="btn btn-primary btn-sm" data-action="start-job" data-id="${esc(booking._id)}">${icon('play')} Start job</button>` : ''}
                    ${canComplete ? `<button class="btn btn-primary btn-sm" data-action="complete-job" data-id="${esc(booking._id)}">${icon('check-circle')} Mark complete</button>` : ''}
                    ${booking.status === 'Completed' ? `<span class="done-pill">${icon('check-circle')} Completed</span>` : ''}
                </div>
            </div>
            ${canComplete ? `<p class="job-hint">${icon('info')} Add your work notes before marking complete — the customer sees them in My bookings.</p>` : ''}
        </article>`;
}

function viewJobs() {
    const active = state.bookings.filter(booking => ['Confirmed', 'In Progress'].includes(booking.status));
    const completed = state.bookings.filter(booking => booking.status === 'Completed');
    const cancelled = state.bookings.filter(booking => booking.status === 'Cancelled');
    const filter = state.jobFilter;
    let list = [];
    if (filter === 'Active') list = active;
    else if (filter === 'Completed') list = completed;
    else list = [...state.bookings];
    list = [...list].sort((a, b) => {
        const aActive = ['Confirmed', 'In Progress'].includes(a.status);
        const bActive = ['Confirmed', 'In Progress'].includes(b.status);
        if (filter === 'All' && aActive !== bActive) return aActive ? -1 : 1;
        return new Date(a.appointmentDate) - new Date(b.appointmentDate) || a.appointmentTime.localeCompare(b.appointmentTime);
    });
    const inProgress = active.filter(booking => booking.status === 'In Progress').length;
    const nextJob = active.slice().sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate) || a.appointmentTime.localeCompare(b.appointmentTime))[0];

    return `
        <div class="page-stack">
            <section class="welcome-band mechanic-band">
                <div class="welcome-copy">
                    <span class="eyebrow"><i class="pulse-dot"></i> BAY WORKSPACE · ${greetingForNow().toUpperCase()}, ${esc(state.me.fullName.split(' ')[0].toUpperCase())}</span>
                    <h2>${active.length ? `You have ${active.length} active job${active.length === 1 ? '' : 's'} on your bench.` : 'Your bay is clear right now.'}</h2>
                    <p>${nextJob ? `Next up: ${esc(nextJob.service?.name || 'Service')} for ${esc(nextJob.customer?.fullName || 'customer')} on ${fmtDate(nextJob.appointmentDate)} at ${esc(nextJob.appointmentTime)}.` : 'New assignments from managers will appear here and trigger a notification.'}</p>
                </div>
                <div class="welcome-actions">
                    <button class="btn btn-glass" data-action="open-chat" data-prompt="What jobs are assigned to me?">${icon('sparkles')} Summarize my jobs</button>
                </div>
            </section>

            <section class="stat-grid four">
                <div class="stat-card"><span class="stat-icon cyan">${icon('clipboard')}</span><div><span>Active jobs</span><strong>${active.length}</strong><small>Confirmed & in progress</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('play')}</span><div><span>In progress</span><strong>${inProgress}</strong><small>Work underway</small></div></div>
                <div class="stat-card"><span class="stat-icon green">${icon('check-circle')}</span><div><span>Completed</span><strong>${completed.length}</strong><small>Lifetime in your bay</small></div></div>
                <div class="stat-card"><span class="stat-icon violet">${icon('star')}</span><div><span>Workshop rating</span><strong>${summarizeReviews(state.reviews).count ? summarizeReviews(state.reviews).avg.toFixed(1) : '—'}<i>/5</i></strong><small>${summarizeReviews(state.reviews).count} verified reviews</small></div></div>
            </section>

            <div class="chip-row">
                ${filterChips([['Active', `Active (${active.length})`], ['Completed', `Completed (${completed.length})`], ['All', `All (${state.bookings.length})`]], filter, 'job-filter')}
                ${cancelled.length && filter === 'All' ? `<span class="chip-note">${icon('info')} ${cancelled.length} cancelled job${cancelled.length === 1 ? '' : 's'} in history</span>` : ''}
            </div>

            ${list.length
                ? `<div class="job-list">${list.map(jobCard).join('')}</div>`
                : emptyState('clipboard', filter === 'Active' ? 'No active jobs assigned' : 'Nothing here yet', filter === 'Active' ? 'When a manager assigns you a confirmed booking, it appears here with customer details and notes.' : 'Completed and past jobs will be listed here.')}
        </div>`;
}

// ---------------------------------------------------------------------
// PAYMENTS
// ---------------------------------------------------------------------
function paymentDateLabel(payment) {
    const booking = payment.booking;
    if (booking && typeof booking === 'object' && booking.appointmentDate) {
        return `${fmtDate(booking.appointmentDate)} at ${booking.appointmentTime || ''}`.trim();
    }
    return fmtDate(payment.createdAt);
}

function viewPayments() {
    const role = state.me.role;
    const all = state.payments;
    const paid = all.filter(p => p.paymentStatus === 'Paid');
    const pending = all.filter(p => p.paymentStatus === 'Pending');
    const failed = all.filter(p => p.paymentStatus === 'Failed');
    const sum = list => list.reduce((total, payment) => total + Number(payment.amount || 0), 0);
    const filter = state.payFilter;
    const filtered = filter === 'All' ? all : all.filter(p => p.paymentStatus === filter);
    const isOps = ['Admin', 'Manager'].includes(role);

    return `
        <div class="page-stack">
            <section class="stat-grid four">
                <div class="stat-card"><span class="stat-icon cyan">${icon('receipt')}</span><div><span>${isOps ? 'Collected revenue' : 'Total paid'}</span><strong>${money(sum(paid))}</strong><small>${paid.length} paid invoice${paid.length === 1 ? '' : 's'}</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('clock')}</span><div><span>Pending verification</span><strong>${money(sum(pending))}</strong><small>${pending.length} awaiting review</small></div></div>
                <div class="stat-card"><span class="stat-icon violet">${icon('ban')}</span><div><span>Void / failed</span><strong>${money(sum(failed))}</strong><small>${failed.length} record${failed.length === 1 ? '' : 's'}</small></div></div>
                <div class="stat-card"><span class="stat-icon green">${icon('credit-card')}</span><div><span>Transactions</span><strong>${all.length}</strong><small>Cash · InstaPay · Vodafone Cash</small></div></div>
            </section>

            <div class="page-toolbar compact">
                <div>
                    <span class="eyebrow">${isOps ? 'PAYMENT OPERATIONS' : 'MY PAYMENTS'}</span>
                    <h2>${filtered.length} transaction${filtered.length === 1 ? '' : 's'}</h2>
                    <p class="panel-sub">${isOps ? 'Verify InstaPay and Vodafone Cash transfers after checking your wallet or bank statement. Customers are notified of every status change.' : 'Electronic payments are verified manually by the workshop. Cash is settled at pickup.'}</p>
                </div>
                ${isOps && pending.length ? `<button class="btn btn-primary" data-action="pay-filter" data-filter="Pending">${icon('alert')} Review pending (${pending.length})</button>` : ''}
            </div>

            <div class="chip-row">
                ${filterChips([['All', `All (${all.length})`], ['Pending', `Pending (${pending.length})`], ['Paid', `Paid (${paid.length})`], ['Failed', `Failed (${failed.length})`]], filter, 'pay-filter')}
            </div>

            ${filtered.length ? `
                <div class="payment-list">
                    <div class="payment-list-head ${isOps ? 'ops' : ''}">
                        <span>Service & customer</span><span>Method</span><span>Amount</span><span>Status</span>${isOps ? '<span>Actions</span>' : '<span>Appointment</span>'}
                    </div>
                    ${filtered.map(payment => {
                        const booking = payment.booking && typeof payment.booking === 'object' ? payment.booking : {};
                        const service = booking.service || {};
                        const customer = booking.customer || {};
                        return `
                        <article class="payment-row ${isOps ? 'ops' : ''}">
                            <div class="pay-main">
                                <span class="service-icon sm ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                                <div>
                                    <strong>${esc(service.name || 'Service')}</strong>
                                    <span>${isOps ? `${esc(customer.fullName || 'Customer')} · ${esc(paymentDateLabel(payment))}` : `${esc(service.category || 'Workshop service')} · Ref ${esc(String(booking._id || payment._id || '').slice(-6).toUpperCase())}`}</span>
                                </div>
                            </div>
                            <div class="pay-method"><span class="method-ico">${icon(paymentMethodIcon(payment.paymentMethod))}</span><span>${esc(payment.paymentMethod || '—')}</span></div>
                            <b class="pay-amount">${money(payment.amount)}</b>
                            <div>${tag(payment.paymentStatus)}</div>
                            ${isOps ? `
                                <div class="card-actions pay-actions">
                                    ${payment.paymentStatus !== 'Paid' ? `<button class="btn btn-primary btn-xs" data-action="payment-status" data-id="${esc(payment._id)}" data-status="Paid">${icon('check')} Mark paid</button>` : ''}
                                    ${payment.paymentStatus !== 'Failed' ? `<button class="btn btn-soft btn-xs" data-action="payment-status" data-id="${esc(payment._id)}" data-status="Failed">${icon('ban')} Void</button>` : ''}
                                    ${payment.paymentStatus !== 'Pending' ? `<button class="btn btn-soft btn-xs" data-action="payment-status" data-id="${esc(payment._id)}" data-status="Pending">${icon('refresh')} Pending</button>` : ''}
                                </div>` : `<span class="pay-appointment">${icon('calendar')} ${esc(paymentDateLabel(payment))}</span>`}
                        </article>`;
                    }).join('')}
                </div>` : emptyState('receipt', `No ${filter === 'All' ? '' : filter.toLowerCase() + ' '}payments`, filter === 'All' ? (isOps ? 'Payments appear here as soon as customers book services.' : 'Your payment records will appear after your first booking.') : 'Try another status filter to see more records.')}
        </div>`;
}

// ---------------------------------------------------------------------
// RATINGS & REVIEWS
// ---------------------------------------------------------------------
function viewReviews() {
    const role = state.me.role;
    const allReviews = state.reviews;
    const summary = summarizeReviews(allReviews);
    const isOps = ['Admin', 'Manager'].includes(role);
    const awaiting = role === 'Customer'
        ? state.bookings.filter(booking => booking.status === 'Completed' && !hasReview(booking._id))
        : [];
    const filter = state.ratingFilter;
    const filtered = filter === 'All' ? allReviews : allReviews.filter(review => String(Math.round(Number(review.rating) || 0)) === String(filter));

    return `
        <div class="page-stack">
            <div class="page-toolbar">
                <div>
                    <span class="eyebrow">RATINGS & REVIEWS</span>
                    <h2>What drivers say about New Care</h2>
                    <p class="panel-sub">${role === 'Customer' ? 'Only customers with a completed booking can leave a review — one per service.' : isOps ? 'Verified feedback from completed bookings. Remove reviews that break community guidelines.' : 'Verified feedback from completed bookings across the workshop.'}</p>
                </div>
                ${isOps && summary.count ? `<span class="verified-pill">${icon('shield-check')} ${summary.count} verified review${summary.count === 1 ? '' : 's'}</span>` : ''}
            </div>

            ${awaiting.length ? `
            <section class="panel awaiting-panel">
                <div class="panel-head">
                    <div><span class="eyebrow">AWAITING YOUR FEEDBACK</span><h3>${awaiting.length} completed service${awaiting.length === 1 ? '' : 's'} to rate</h3><p class="panel-sub">Your review helps other drivers and our team improve.</p></div>
                </div>
                <div class="awaiting-grid">
                    ${awaiting.map(booking => {
                        const service = booking.service || {};
                        return `
                        <div class="awaiting-card">
                            <div class="booking-service">
                                <span class="service-icon ${categoryClass(service.category)}">${icon(serviceIcon(service.category))}</span>
                                <div><strong>${esc(service.name || 'Service')}</strong><span>Completed ${fmtDate(booking.appointmentDate)} · ${esc(booking.mechanic?.fullName || 'New Care team')}</span></div>
                            </div>
                            <button class="btn btn-primary btn-sm" data-action="write-review" data-id="${esc(booking._id)}">${icon('star')} Write a review</button>
                        </div>`;
                    }).join('')}
                </div>
            </section>` : ''}

            ${summary.count ? `
                ${ratingSummaryBlock(allReviews)}
                <div class="chip-row ratings-filter">
                    ${filterChips([
                        ['All', `All reviews (${summary.count})`],
                        ['5', `5 star (${summary.dist[5]})`],
                        ['4', `4 star (${summary.dist[4]})`],
                        ['3', `3 star (${summary.dist[3]})`],
                        ['2', `2 star (${summary.dist[2]})`],
                        ['1', `1 star (${summary.dist[1]})`]
                    ], filter, 'rating-filter')}
                </div>
                ${filtered.length
                    ? `<div class="reviews-grid">${filtered.map(review => reviewCard(review, { canDelete: isOps })).join('')}</div>`
                    : emptyState('star', 'No reviews with this rating', 'Choose another star filter to read more feedback.')}
            ` : emptyState('star', 'No reviews yet', role === 'Customer' ? 'Complete a service and share your experience — your review will appear here.' : 'Verified customer reviews will appear here after completed bookings are rated.')}
        </div>`;
}

// ---------------------------------------------------------------------
// TEAM & ACCESS (ADMIN)
// ---------------------------------------------------------------------
function roleSummaryCounts() {
    const counts = { Customer: 0, Mechanic: 0, Manager: 0, Admin: 0 };
    for (const user of state.users) counts[user.role] = (counts[user.role] || 0) + 1;
    return counts;
}

function viewTeam() {
    if (state.me.role !== 'Admin') {
        return emptyState('lock', 'Admin access only', 'Team and account management is restricted to administrators.');
    }
    const counts = roleSummaryCounts();
    const activeCount = state.users.filter(user => user.status === 'Active').length;
    const blockedCount = state.users.length - activeCount;
    const filter = state.teamFilter;
    const filtered = filter === 'All' ? state.users : state.users.filter(user => user.role === filter);

    return `
        <div class="page-stack">
            <section class="stat-grid four">
                <div class="stat-card"><span class="stat-icon cyan">${icon('users')}</span><div><span>Total accounts</span><strong>${state.users.length}</strong><small>${activeCount} active · ${blockedCount} blocked</small></div></div>
                <div class="stat-card"><span class="stat-icon green">${icon('user')}</span><div><span>Customers</span><strong>${counts.Customer || 0}</strong><small>Book and review services</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('wrench')}</span><div><span>Mechanics</span><strong>${counts.Mechanic || 0}</strong><small>Work assigned jobs</small></div></div>
                <div class="stat-card"><span class="stat-icon violet">${icon('shield-check')}</span><div><span>Managers & Admins</span><strong>${(counts.Manager || 0) + (counts.Admin || 0)}</strong><small>Operations and control</small></div></div>
            </section>

            <div class="page-toolbar compact">
                <div>
                    <span class="eyebrow">TEAM & ACCESS</span>
                    <h2>${filtered.length} account${filtered.length === 1 ? '' : 's'}</h2>
                    <p class="panel-sub">Change roles or block compromised accounts. The last active administrator is protected and you cannot block or demote yourself.</p>
                </div>
            </div>

            <div class="chip-row">
                ${filterChips([['All', `All (${state.users.length})`], ...Object.keys(ROLE_META).map(role => [role, `${role} (${counts[role] || 0})`])], filter, 'team-filter')}
            </div>

            <div class="panel table-panel">
                <div class="team-table">
                    <div class="team-row team-head">
                        <span>Account</span><span>Contact</span><span>Role</span><span>Status</span><span>Joined</span><span>Action</span>
                    </div>
                    ${filtered.map(user => {
                        const isSelf = String(user._id) === String(state.me.id);
                        const blocked = user.status === 'Blocked';
                        return `
                        <div class="team-row ${blocked ? 'is-blocked' : ''}">
                            <div class="person">${avatar(user.fullName)}<div><strong>${esc(user.fullName)} ${isSelf ? '<em class="you-tag">You</em>' : ''}</strong><span>${esc(user.email)}</span></div></div>
                            <div class="team-contact"><span>${esc(user.phone || '—')}</span></div>
                            <div>
                                <select class="inline-select" data-change="team-role" data-id="${esc(user._id)}" aria-label="Role for ${esc(user.fullName)}" ${isSelf ? 'disabled title="You cannot change your own role"' : ''}>
                                    ${Object.keys(ROLE_META).map(role => `<option value="${role}" ${user.role === role ? 'selected' : ''}>${role}</option>`).join('')}
                                </select>
                            </div>
                            <div>${tag(blocked ? 'Blocked' : 'Active')}</div>
                            <div class="team-joined">${fmtDate(user.createdAt)}</div>
                            <div>
                                ${isSelf
                                    ? `<span class="muted-note">${icon('lock')} Protected</span>`
                                    : `<button class="btn btn-xs ${blocked ? 'btn-primary' : 'btn-danger-soft'}" data-action="team-toggle-status" data-id="${esc(user._id)}" data-status="${blocked ? 'Active' : 'Blocked'}">${icon(blocked ? 'check' : 'ban')} ${blocked ? 'Activate' : 'Block'}</button>`}
                            </div>
                        </div>`;
                    }).join('')}
                    ${!filtered.length ? emptyState('users', 'No accounts in this role', 'Try another role filter.') : ''}
                </div>
            </div>
        </div>`;
}

// ---------------------------------------------------------------------
// NOTIFICATIONS
// ---------------------------------------------------------------------
function notificationRow(item) {
    return `
        <article class="notification-row ${item.read ? '' : 'is-unread'}">
            <button class="notification-main" data-action="open-notification" data-id="${esc(item._id)}">
                <span class="notif-type nt-${esc(item.type || 'system')}">${icon(notifIcon(item.type))}</span>
                <span class="notification-copy">
                    <span class="notification-title"><strong>${esc(item.title)}</strong>${item.read ? '' : '<i class="unread-dot"></i>'}</span>
                    <span class="notification-msg">${esc(item.message)}</span>
                    <small>${esc(timeAgo(item.createdAt))} · ${esc(String(item.type || 'system').toUpperCase())}</small>
                </span>
            </button>
            <div class="notification-actions">
                ${item.read ? '' : `<button class="icon-btn" data-action="read-notification" data-id="${esc(item._id)}" title="Mark as read" aria-label="Mark as read">${icon('check')}</button>`}
                <button class="icon-btn danger-hover" data-action="delete-notification" data-id="${esc(item._id)}" title="Delete notification" aria-label="Delete notification">${icon('trash')}</button>
            </div>
        </article>`;
}

function viewNotifications() {
    const all = state.notifications.items;
    const unread = all.filter(item => !item.read);
    const filter = state.notifFilter;
    const filtered = filter === 'Unread' ? unread : all;
    return `
        <div class="page-stack">
            <div class="page-toolbar">
                <div>
                    <span class="eyebrow">NOTIFICATION CENTER</span>
                    <h2>${unread.length ? `${unread.length} unread update${unread.length === 1 ? '' : 's'}` : 'You are all caught up'}</h2>
                    <p class="panel-sub">Booking confirmations, job assignments, payment checks and review alerts — all in one place.</p>
                </div>
                <div class="toolbar-actions">
                    ${unread.length ? `<button class="btn btn-soft" data-action="mark-all-read">${icon('check')} Mark all read</button>` : ''}
                </div>
            </div>
            <div class="chip-row">
                ${filterChips([['All', `All (${all.length})`], ['Unread', `Unread (${unread.length})`]], filter, 'notif-filter')}
            </div>
            ${filtered.length
                ? `<div class="notification-list">${filtered.map(notificationRow).join('')}</div>`
                : emptyState('bell', filter === 'Unread' ? 'No unread notifications' : 'No notifications yet', filter === 'Unread' ? 'You’ve read everything. Switch to All to see your notification history.' : 'Updates about your bookings, jobs, payments and reviews will appear here.')}
        </div>`;
}

// ---------------------------------------------------------------------
// ACCOUNT
// ---------------------------------------------------------------------
function viewAccount() {
    const me = state.me;
    const role = me.role;
    const access = {
        Customer: ['Browse the service catalog with live pricing', 'Book appointments with real-time slot availability', 'Track bookings, cancel upcoming visits and view receipts', 'Rate completed services once per booking', 'Get personalised recommendations and ask New Care AI'],
        Mechanic: ['View jobs assigned to you with customer contact details', 'Start confirmed jobs, add work notes and mark jobs complete', 'Read the service catalog and verified ratings', 'Ask New Care AI to summarize your queue'],
        Manager: ['Confirm, progress, cancel and assign every booking', 'Manage the service catalog, pricing and availability', 'Verify or void payments and notify customers', 'Moderate reviews and monitor operations analytics', 'Ask New Care AI for an operations summary'],
        Admin: ['Everything a Manager can do across the workshop', 'Manage team accounts, roles and account status', 'Protect the last active administrator from removal', 'Ask New Care AI for an operations summary']
    }[role];

    return `
        <div class="page-stack">
            <section class="profile-card">
                <div class="profile-bg"></div>
                <div class="profile-main">
                    ${avatar(me.fullName, 'xl')}
                    <div class="profile-copy">
                        <span class="eyebrow">${esc(role.toUpperCase())} ACCOUNT</span>
                        <h2>${esc(me.fullName)}</h2>
                        <div class="profile-chips">
                            <span>${icon('mail')} ${esc(me.email)}</span>
                            <span>${icon('phone')} ${esc(me.phone || 'No phone on file')}</span>
                            ${roleBadge(role)}
                            <span class="tag tag-active"><span class="tag-dot"></span>${esc(me.status || 'Active')}</span>
                        </div>
                    </div>
                    <button class="btn btn-glass" data-action="open-chat">${icon('sparkles')} Ask New Care AI</button>
                </div>
            </section>

            <div class="account-grid">
                <section class="panel">
                    <div class="panel-head">
                        <div><span class="eyebrow">SECURITY</span><h3>Change password</h3><p class="panel-sub">Use at least 8 characters with a letter and a number. You stay signed in on this device.</p></div>
                    </div>
                    <form class="account-form" data-form="password" novalidate>
                        <div class="field">
                            <label for="pw-current">Current password</label>
                            <div class="input-wrap">${icon('lock')}<input id="pw-current" name="currentPassword" type="password" autocomplete="current-password" placeholder="Enter current password" required><button type="button" class="input-action" data-action="toggle-password" aria-label="Show password">${icon('eye')}</button></div>
                        </div>
                        <div class="field-grid two">
                            <div class="field">
                                <label for="pw-new">New password</label>
                                <div class="input-wrap">${icon('key')}<input id="pw-new" name="newPassword" type="password" autocomplete="new-password" placeholder="8+ characters, letter & number" required></div>
                            </div>
                            <div class="field">
                                <label for="pw-confirm">Confirm new password</label>
                                <div class="input-wrap">${icon('key')}<input id="pw-confirm" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Repeat new password" required></div>
                            </div>
                        </div>
                        <div class="form-inline-msg" id="password-msg" role="alert"></div>
                        <div class="form-actions"><button type="submit" class="btn btn-primary">${icon('shield-check')} Update password</button></div>
                    </form>
                </section>

                <section class="panel">
                    <div class="panel-head">
                        <div><span class="eyebrow">YOUR ACCESS</span><h3>What you can do as ${role}</h3></div>
                    </div>
                    <ul class="access-list">
                        ${access.map(item => `<li>${icon('check-circle')}<span>${esc(item)}</span></li>`).join('')}
                    </ul>
                    <div class="info-strip">${icon('info')}<span>Need a different role? An administrator can update workspace roles from Team & access — or sign up for a separate account.</span></div>
                </section>
            </div>

            <section class="panel danger-zone">
                <div class="danger-zone-copy">
                    <span class="eyebrow">DANGER ZONE</span>
                    <h3>Delete account</h3>
                    <p>Permanently remove your ${esc(role.toLowerCase())} account and its personal data. ${role === 'Customer' ? 'Your bookings and reviews are removed and upcoming slots are released.' : role === 'Mechanic' ? 'Active jobs assigned to you are unassigned so managers can reassign them.' : 'Workshop records are kept for reporting; the last active admin is always protected.'} This cannot be undone.</p>
                </div>
                <button class="btn btn-danger" data-action="open-delete-account">${icon('trash')} Delete my account</button>
            </section>

            <div class="account-session-row">
                <button class="btn btn-soft" data-action="logout">${icon('logout')} Log out on this device</button>
                <span>Signed in as ${esc(me.email)}</span>
            </div>
        </div>`;
}

// ---------------------------------------------------------------------
// VIEW DISPATCH + RENDER
// ---------------------------------------------------------------------
function renderView() {
    const role = state.me.role;
    switch (state.tab) {
        case 'home': return viewCustomerHome();
        case 'services': return viewServices();
        case 'book': return viewBook();
        case 'bookings': return ['Admin', 'Manager'].includes(role) ? viewOpsBookings() : viewCustomerBookings();
        case 'jobs': return viewJobs();
        case 'payments': return viewPayments();
        case 'reviews': return viewReviews();
        case 'team': return viewTeam();
        case 'notifications': return viewNotifications();
        case 'account': return viewAccount();
        case 'overview': return viewOverview();
        default: return role === 'Customer' ? viewCustomerHome() : role === 'Mechanic' ? viewJobs() : viewOverview();
    }
}

function render() {
    const app = $('#app');
    if (!app) return;
    if (state.me) app.innerHTML = renderShell();
    else app.innerHTML = renderLanding();
    renderChat();
}

// ---------------------------------------------------------------------
// OPS OVERVIEW (MANAGER / ADMIN)
// ---------------------------------------------------------------------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function viewOverview() {
    const d = state.dashboard || {};
    const first = state.me.fullName.split(' ')[0];
    const statusCountsData = d.statusCounts || {};
    const totalStatus = Math.max(1, STATUSES.reduce((sum, status) => sum + (statusCountsData[status] || 0), 0));
    const monthly = Array.isArray(d.monthlyRevenue) ? d.monthlyRevenue : [];
    const maxRevenue = Math.max(1, ...monthly.map(item => Number(item.revenue) || 0));
    const topServices = Array.isArray(d.topServices) ? d.topServices : [];
    const maxServiceCount = Math.max(1, ...topServices.map(item => item.count || 0));
    const methods = Array.isArray(d.paymentMethods) ? d.paymentMethods : [];
    const maxMethodAmount = Math.max(1, ...methods.map(item => Number(item.amount) || 0));
    const pendingList = state.bookings.filter(booking => booking.status === 'Pending')
        .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));
    const statusColors = { Pending: 'pending', Confirmed: 'confirmed', 'In Progress': 'progress', Completed: 'completed', Cancelled: 'cancelled' };
    const rating = d.reviews || { count: 0, average: 0 };

    return `
        <div class="page-stack">
            <section class="welcome-band ops-band">
                <div class="welcome-copy">
                    <span class="eyebrow"><i class="pulse-dot"></i> ${greetingForNow().toUpperCase()}, ${esc(first.toUpperCase())} · LIVE OPERATIONS</span>
                    <h2>${d.pendingBookings ? `${d.pendingBookings} booking${d.pendingBookings === 1 ? '' : 's'} need${d.pendingBookings === 1 ? 's' : ''} confirmation.` : 'Operations are running smoothly.'}</h2>
                    <p>${d.activeJobs ? `${d.activeJobs} active job${d.activeJobs === 1 ? '' : 's'} in the workshop across ${d.mechanics || 0} active mechanic${d.mechanics === 1 ? '' : 's'}.` : 'No active jobs in the bays right now.'}${d.pendingPayments ? ` ${d.pendingPayments} payment${d.pendingPayments === 1 ? '' : 's'} await verification.` : ' All payments are reconciled.'}</p>
                </div>
                <div class="welcome-actions">
                    <button class="btn btn-primary" data-action="nav" data-tab="bookings">${icon('calendar')} Manage bookings</button>
                    <button class="btn btn-glass" data-action="open-chat" data-prompt="Give me today’s operations summary">${icon('sparkles')} AI summary</button>
                </div>
            </section>

            <section class="stat-grid six">
                <div class="stat-card"><span class="stat-icon cyan">${icon('dollar')}</span><div><span>Collected revenue</span><strong>${money(d.revenue || 0)}</strong><small>From paid invoices</small></div></div>
                <div class="stat-card"><span class="stat-icon violet">${icon('calendar')}</span><div><span>Total bookings</span><strong>${d.bookings || 0}</strong><small>All time</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('wrench')}</span><div><span>Active jobs</span><strong>${d.activeJobs || 0}</strong><small>Confirmed & in progress</small></div></div>
                <div class="stat-card"><span class="stat-icon red">${icon('alert')}</span><div><span>Pending confirmations</span><strong>${d.pendingBookings || 0}</strong><small>Needs review</small></div></div>
                <div class="stat-card"><span class="stat-icon green">${icon('credit-card')}</span><div><span>Pending payments</span><strong>${d.pendingPayments || 0}</strong><small>Awaiting verification</small></div></div>
                <div class="stat-card"><span class="stat-icon amber">${icon('star')}</span><div><span>Average rating</span><strong>${rating.count ? Number(rating.average || 0).toFixed(1) : '—'}<i>/5</i></strong><small>${rating.count} verified review${rating.count === 1 ? '' : 's'}</small></div></div>
            </section>

            ${pendingList.length ? `
            <section class="panel">
                <div class="panel-head">
                    <div><span class="eyebrow">ACTION NEEDED</span><h3>Bookings awaiting confirmation</h3><p class="panel-sub">Confirm to notify the customer, then assign an available mechanic.</p></div>
                    <button class="text-link" data-action="nav" data-tab="bookings">Open bookings ${icon('arrow-right')}</button>
                </div>
                <div class="pending-strip">
                    ${pendingList.slice(0, 4).map(booking => `
                        <div class="pending-item">
                            <div class="person">${avatar(booking.customer?.fullName || 'Customer')}<div><strong>${esc(booking.customer?.fullName || 'Customer')}</strong><span>${esc(booking.service?.name || 'Service')} · ${fmtDate(booking.appointmentDate)} at ${esc(booking.appointmentTime)}</span></div></div>
                            <div class="card-actions">
                                <b class="pending-price">${money(booking.totalPrice)}</b>
                                <button class="btn btn-primary btn-xs" data-action="ops-set-status" data-id="${esc(booking._id)}" data-status="Confirmed">${icon('check')} Confirm</button>
                                <button class="btn btn-soft btn-xs" data-action="nav" data-tab="bookings">${icon('users')} Assign</button>
                            </div>
                        </div>`).join('')}
                </div>
            </section>` : ''}

            <div class="ops-charts-grid">
                <section class="panel chart-panel">
                    <div class="panel-head">
                        <div><span class="eyebrow">REVENUE</span><h3>Monthly collected revenue</h3><p class="panel-sub">Paid invoices over the last ${monthly.length || 0} month${monthly.length === 1 ? '' : 's'}.</p></div>
                        <span class="mini-badge">${icon('trending-up')} ${money(d.revenue || 0)} total</span>
                    </div>
                    ${monthly.length ? `
                    <div class="bar-chart" role="img" aria-label="Monthly revenue bar chart">
                        ${monthly.map(item => {
                            const height = Math.max(4, Math.round((Number(item.revenue || 0) / maxRevenue) * 100));
                            return `<div class="bar-col" title="${MONTHS[(item.month || 1) - 1]} ${item.year}: ${money(item.revenue)}">
                                <span class="bar-value">${compactMoney(item.revenue)}</span>
                                <div class="bar-track-v"><i style="height:${height}%"></i></div>
                                <span class="bar-label">${MONTHS[(item.month || 1) - 1]}</span>
                            </div>`;
                        }).join('')}
                    </div>
                    <div class="chart-foot">${icon('info')} Values shown in EGP thousands (k). Hover or tap a bar for the exact amount.</div>` : emptyState('chart', 'No revenue data yet', 'Collected payments will build this chart.')}
                </section>

                <section class="panel">
                    <div class="panel-head">
                        <div><span class="eyebrow">PIPELINE</span><h3>Booking status mix</h3><p class="panel-sub">Distribution across all ${d.bookings || 0} bookings.</p></div>
                    </div>
                    <div class="status-bars">
                        ${STATUSES.map(status => {
                            const count = statusCountsData[status] || 0;
                            const pct = Math.round((count / totalStatus) * 100);
                            return `<div class="status-bar-row">
                                <div class="status-bar-top"><span><i class="pd ${statusColors[status]}"></i>${esc(status)}</span><b>${count} <small>${pct}%</small></b></div>
                                <div class="bar-track"><i class="sb-${statusColors[status]}" style="width:${pct}%"></i></div>
                            </div>`;
                        }).join('')}
                    </div>
                    <div class="mini-stats-row">
                        <div><span>${icon('users')} Customers</span><strong>${d.customers || 0}</strong></div>
                        <div><span>${icon('wrench')} Active mechanics</span><strong>${d.mechanics || 0}</strong></div>
                        <div><span>${icon('grid')} Services</span><strong>${d.serviceCount || state.services.length}</strong></div>
                    </div>
                </section>
            </div>

            <div class="ops-charts-grid even">
                <section class="panel">
                    <div class="panel-head">
                        <div><span class="eyebrow">DEMAND</span><h3>Top services</h3><p class="panel-sub">By booking volume, excluding cancellations.</p></div>
                    </div>
                    ${topServices.length ? `<div class="rank-list">
                        ${topServices.map((item, index) => `
                            <div class="rank-row">
                                <span class="rank-num">0${index + 1}</span>
                                <div class="rank-main"><strong>${esc(item.name || 'Removed service')}</strong><div class="bar-track"><i style="width:${Math.round(((item.count || 0) / maxServiceCount) * 100)}%"></i></div></div>
                                <div class="rank-value"><b>${item.count || 0}</b><span>${money(item.revenue || 0)}</span></div>
                            </div>`).join('')}
                    </div>` : emptyState('chart', 'No service demand yet', 'Bookings will populate this ranking.')}
                </section>

                <div class="ops-side-stack">
                    <section class="panel">
                        <div class="panel-head">
                            <div><span class="eyebrow">PAYMENTS</span><h3>Payment methods</h3></div>
                        </div>
                        ${methods.length ? `<div class="method-bars">
                            ${methods.map(item => {
                                const amount = Number(item.amount || 0);
                                return `<div class="method-row">
                                    <span class="pay-method-icon">${icon(paymentMethodIcon(item._id))}</span>
                                    <div class="rank-main"><strong>${esc(item._id || 'Unknown')} <small>· ${item.count} txn${item.count === 1 ? '' : 's'}</small></strong><div class="bar-track"><i style="width:${Math.max(4, Math.round((amount / maxMethodAmount) * 100))}%"></i></div></div>
                                    <b>${money(amount)}</b>
                                </div>`;
                            }).join('')}
                        </div>` : emptyState('credit-card', 'No payment records yet', 'Transactions appear here as customers book.')}
                    </section>

                    <section class="panel">
                        <div class="panel-head">
                            <div><span class="eyebrow">TEAM</span><h3>Mechanic workload</h3></div>
                            <button class="text-link" data-action="nav" data-tab="bookings">Assign jobs ${icon('arrow-right')}</button>
                        </div>
                        ${state.mechanics.length ? `<div class="mechanic-load-list">
                            ${state.mechanics.map(mechanic => `
                                <div class="mechanic-load-row">
                                    ${avatar(mechanic.fullName, 'sm')}
                                    <div><strong>${esc(mechanic.fullName)}</strong><span>${esc(mechanic.email)}</span></div>
                                    <span class="load-pill ${mechanic.activeJobs ? 'is-busy' : ''}">${mechanic.activeJobs} active job${mechanic.activeJobs === 1 ? '' : 's'}</span>
                                </div>`).join('')}
                        </div>` : emptyState('users', 'No active mechanics', 'Activate or add a mechanic account to assign jobs.')}
                    </section>
                </div>
            </div>

            <section class="panel">
                <div class="panel-head">
                    <div><span class="eyebrow">VOICE OF CUSTOMER</span><h3>Latest verified reviews</h3><p class="panel-sub">Averaging ${rating.count ? Number(rating.average || 0).toFixed(1) : '—'}/5 from ${rating.count} review${rating.count === 1 ? '' : 's'}.</p></div>
                    <button class="text-link" data-action="nav" data-tab="reviews">All ratings ${icon('arrow-right')}</button>
                </div>
                ${state.reviews.length ? `<div class="reviews-grid">${state.reviews.slice(0, 3).map(review => reviewCard(review)).join('')}</div>` : emptyState('star', 'No reviews yet', 'Completed bookings can be rated by customers.')}
            </section>
        </div>`;
}

// ---------------------------------------------------------------------
// ACTION HANDLERS
// ---------------------------------------------------------------------
async function reloadAndRender(message) {
    try {
        await loadData();
    } catch (error) {
        console.error('Refresh failed:', error.message);
        toast(error.message);
    }
    render();
    if (message) toast(message);
}

function handleLogout() {
    clearSession();
    state.modal = null;
    state.tab = '';
    state.landingMenu = false;
    state.notificationTimer = null;
    renderModal();
    render();
    window.scrollTo({ top: 0 });
    toast('You have been signed out');
}

async function goTab(tab) {
    if (!state.me) return;
    if (!allowedTabsFor(state.me.role).has(tab)) tab = defaultTabFor(state.me.role);
    state.tab = tab;
    state.notifOpen = false;
    state.accountMenu = false;
    state.mobileNav = false;
    render();
    window.scrollTo({ top: 0 });
    try {
        await loadData();
        render();
    } catch (error) {
        toast(error.message);
    }
}

function updateLandingServices() {
    const chips = $('#landing-cat-chips');
    if (chips) {
        chips.innerHTML = landingCategories().map(category => `<button class="chip ${state.landingServiceFilter === category ? 'is-active' : ''}" data-action="landing-filter" data-filter="${esc(category)}">${esc(category)}</button>`).join('');
    }
    const grid = $('#landing-service-grid');
    if (grid) grid.innerHTML = landingServiceCards();
}

function prepareBook(serviceId) {
    if (!state.me) return;
    if (state.me.role !== 'Customer') {
        toast('Only customer accounts can book services');
        return;
    }
    const service = state.services.find(item => String(item._id) === String(serviceId))
        || publicServices().find(item => String(item._id) === String(serviceId));
    if (!service) {
        toast('That service is no longer available');
        return;
    }
    state.booking = {
        serviceId: String(service._id),
        date: '',
        time: '',
        paymentMethod: state.booking.paymentMethod || 'Cash',
        slots: null,
        slotsLoading: false,
        slotsError: ''
    };
    goTab('book');
}

async function loadSlots() {
    const booking = state.booking;
    booking.time = '';
    if (!booking.date) {
        booking.slots = null;
        booking.slotsError = '';
        render();
        return;
    }
    booking.slotsLoading = true;
    booking.slotsError = '';
    render();
    try {
        const rows = await api(`/bookings/availability?date=${encodeURIComponent(booking.date)}`);
        booking.slots = Array.isArray(rows) ? rows : [];
    } catch (error) {
        booking.slots = [];
        booking.slotsError = error.message;
    } finally {
        booking.slotsLoading = false;
        render();
    }
}

async function refreshRecommendations() {
    if (state.refreshRecsLoading) return;
    state.refreshRecsLoading = true;
    render();
    try {
        const data = await api('/recommendations');
        state.recommendations = Array.isArray(data.items) ? data.items : [];
        toast('Recommendations refreshed');
    } catch (error) {
        toast(error.message);
    } finally {
        state.refreshRecsLoading = false;
        render();
    }
}

async function updateBookingStatus(id, status, successMessage, reloadOnError = true) {
    try {
        await api(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
        await reloadAndRender(successMessage || `Booking moved to ${status}`);
    } catch (error) {
        toast(error.message);
        if (reloadOnError) {
            try { await loadData(); } catch (_) { /* keep current view */ }
            render();
        }
    }
}

async function assignMechanic(bookingId, mechanicId) {
    try {
        await api(`/bookings/${bookingId}/assign`, { method: 'PATCH', body: JSON.stringify({ mechanicId: mechanicId || null }) });
        await reloadAndRender(mechanicId ? 'Mechanic assigned and notified' : 'Mechanic unassigned');
    } catch (error) {
        toast(error.message);
        await reloadAndRender();
    }
}

async function updatePaymentStatus(id, paymentStatus) {
    try {
        await api(`/payments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ paymentStatus }) });
        await reloadAndRender(paymentStatus === 'Paid' ? 'Payment marked as paid — customer notified' : `Payment marked as ${paymentStatus.toLowerCase()}`);
    } catch (error) {
        toast(error.message);
        await reloadAndRender();
    }
}

async function updateUser(id, updates) {
    try {
        const updated = await api(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
        await reloadAndRender(updates.role ? `Role updated to ${updated.role}` : updates.status === 'Blocked' ? 'Account blocked' : 'Account reactivated');
    } catch (error) {
        toast(error.message);
        await reloadAndRender();
    }
}

async function openNotification(id) {
    const item = state.notifications.items.find(entry => String(entry._id) === String(id));
    if (!item) return;
    state.notifOpen = false;
    if (!item.read) {
        try { await api(`/notifications/${id}/read`, { method: 'PATCH' }); } catch (_) { /* non-blocking */ }
    }
    const allowed = allowedTabsFor(state.me.role);
    const target = allowed.has(item.link) ? item.link : defaultTabFor(state.me.role);
    if (state.tab === target) {
        await reloadAndRender();
        window.scrollTo({ top: 0 });
    } else {
        await goTab(target);
    }
}

async function handleConfirmAction() {
    const modal = state.modal;
    if (!modal || modal.type !== 'confirm' || modal.busy) return;
    const { action, payload } = modal;
    modal.busy = true;
    modal.error = '';
    renderModal();
    let message = '';
    try {
        if (action === 'cancel-booking') {
            const data = await api(`/bookings/${payload.id}/cancel`, { method: 'PATCH' });
            message = data.message || 'Booking cancelled';
        } else if (action === 'complete-job') {
            await api(`/bookings/${payload.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Completed' }) });
            message = 'Job marked complete — customer notified';
        } else if (action === 'ops-complete') {
            await api(`/bookings/${payload.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Completed' }) });
            message = 'Booking completed — customer notified';
        } else if (action === 'delete-review') {
            await api(`/reviews/${payload.id}`, { method: 'DELETE' });
            message = 'Review deleted';
        } else if (action === 'delete-service') {
            await api(`/services/${payload.id}`, { method: 'DELETE' });
            message = 'Service removed from the catalog';
        } else if (action === 'team-status') {
            await api(`/users/${payload.id}`, { method: 'PATCH', body: JSON.stringify({ status: payload.status }) });
            message = payload.status === 'Blocked' ? 'Account blocked' : 'Account reactivated';
        } else if (action === 'team-role-change') {
            const updated = await api(`/users/${payload.id}`, { method: 'PATCH', body: JSON.stringify({ role: payload.role }) });
            message = `Role updated to ${updated.role}`;
        } else {
            throw new Error('Unknown action');
        }
    } catch (error) {
        modal.busy = false;
        modal.error = error.message;
        renderModal();
        return;
    }
    state.modal = null;
    renderModal();
    await reloadAndRender(message);
}

// ---------------------------------------------------------------------
// FORM HANDLERS
// ---------------------------------------------------------------------
function setAuthError(message) {
    if (!state.modal || state.modal.type !== 'auth') return;
    state.modal.error = message;
    state.modal.busy = false;
    renderModal();
}

async function handleAuthSubmit(form) {
    const modal = state.modal;
    if (!modal || modal.type !== 'auth' || modal.busy) return;
    const fd = new FormData(form);
    const values = {
        fullName: String(fd.get('fullName') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        password: String(fd.get('password') || ''),
        inviteCode: String(fd.get('inviteCode') || '').trim()
    };
    modal.form = values;
    const isRegister = modal.mode === 'register';
    const role = modal.role;

    if (isRegister) {
        if (values.fullName.length < 2) return setAuthError('Enter your full name (2–100 characters).');
        if (values.phone.length < 7) return setAuthError('Enter a valid phone number.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return setAuthError('Enter a valid email address.');
    if (!values.password) return setAuthError('Enter your password.');
    if (isRegister && (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password))) {
        return setAuthError('Password must be at least 8 characters and include a letter and a number.');
    }
    if (isRegister && ['Manager', 'Admin'].includes(role) && !values.inviteCode) {
        return setAuthError('Enter the staff invite code to create a Manager or Admin account.');
    }

    modal.error = '';
    modal.busy = true;
    renderModal();

    try {
        const payload = isRegister
            ? { fullName: values.fullName, phone: values.phone, email: values.email, password: values.password, role, inviteCode: values.inviteCode }
            : { email: values.email, password: values.password, role };
        const data = await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body: JSON.stringify(payload) });
        state.token = data.token;
        state.me = normalizeUser(data.user);
        persistSession();
        // Reset workspace-specific state for the newly signed-in user.
        state.bookings = [];
        state.payments = [];
        state.recommendations = [];
        state.dashboard = {};
        state.users = [];
        state.mechanics = [];
        state.notifications = { items: [], unread: 0 };
        state.chat = { open: false, messages: [], suggestions: [], status: { configured: false, model: 'gemini-2.5-flash' }, loading: false, draft: '', error: '' };
        state.booking = { serviceId: null, date: '', time: '', paymentMethod: 'Cash', slots: null, slotsLoading: false, slotsError: '' };
        state.notifOpen = false;
        state.accountMenu = false;
        state.landingMenu = false;
        state.serviceFilter = 'All';
        state.bookingFilter = 'All';
        state.opsBookingFilter = 'All';
        state.jobFilter = 'Active';
        state.payFilter = 'All';
        state.ratingFilter = 'All';
        state.notifFilter = 'All';
        state.teamFilter = 'All';
        state.modal = null;
        state.tab = defaultTabFor(state.me.role);
        renderModal();
        try {
            await loadData();
        } catch (error) {
            toast(error.message);
        }
        render();
        window.scrollTo({ top: 0 });
        const successMessage = isRegister ? `Welcome to New Care, ${state.me.fullName.split(' ')[0]}!` : `Welcome back, ${state.me.fullName.split(' ')[0]}!`;
        toast(successMessage);
    } catch (error) {
        if (state.modal && state.modal.type === 'auth') {
            state.modal.busy = false;
            state.modal.error = error.message;
            renderModal();
        } else {
            toast(error.message);
        }
    }
}

async function handleBookingSubmit(form) {
    if (!state.booking.slotsLoading) {
        const fd = new FormData(form);
        const serviceId = String(fd.get('serviceId') || '');
        const date = String(fd.get('date') || '');
        const paymentMethod = String(fd.get('paymentMethod') || '');
        const time = state.booking.time || '';
        if (!serviceId) return toast('Choose a service');
        if (!date) return toast('Choose an appointment date');
        if (date < getToday()) return toast('Choose today or a future date');
        if (!time) return toast('Pick an available start time');
        if (!paymentMethod) return toast('Choose a payment method');
        const submitBtn = form.querySelector('button[type="submit"]');
        const original = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Reserving slot…';
        try {
            const data = await api('/bookings', { method: 'POST', body: JSON.stringify({ serviceId, date, time, paymentMethod }) });
            state.booking = { serviceId: null, date: '', time: '', paymentMethod: 'Cash', slots: null, slotsLoading: false, slotsError: '' };
            state.tab = 'bookings';
            state.bookingFilter = 'All';
            await loadData();
            render();
            window.scrollTo({ top: 0 });
            toast(data.message || 'Booking submitted — awaiting confirmation');
        } catch (error) {
            toast(error.message);
            if (error.status === 409) {
                await loadSlots();
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = original;
            }
        }
    }
}

async function handleServiceSubmit(form) {
    const modal = state.modal;
    if (!modal || modal.type !== 'service' || modal.busy) return;
    const fd = new FormData(form);
    const values = {
        name: String(fd.get('name') || '').trim(),
        category: String(fd.get('category') || 'Maintenance'),
        description: String(fd.get('description') || '').trim(),
        price: String(fd.get('price') || '').trim(),
        duration: String(fd.get('duration') || '').trim(),
        isAvailable: form.querySelector('[name="isAvailable"]')?.checked ? 'true' : 'false'
    };
    modal.form = values;
    let error = '';
    if (values.name.length < 2) error = 'Enter a service name.';
    else if (!CATEGORIES.includes(values.category)) error = 'Choose a valid category.';
    else if (values.description.length < 10) error = 'Describe the service in at least 10 characters.';
    else if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) < 0) error = 'Enter a valid price in EGP.';
    else if (!Number.isInteger(Number(values.duration)) || Number(values.duration) < 1) error = 'Duration must be a whole number of minutes.';
    if (error) {
        modal.error = error;
        renderModal();
        return;
    }
    modal.busy = true;
    modal.error = '';
    renderModal();
    const payload = {
        name: values.name,
        category: values.category,
        description: values.description,
        price: Number(values.price),
        duration: Number(values.duration),
        isAvailable: values.isAvailable === 'true'
    };
    try {
        if (modal.id) await api(`/services/${modal.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        else await api('/services', { method: 'POST', body: JSON.stringify(payload) });
    } catch (err) {
        modal.busy = false;
        modal.error = err.message;
        renderModal();
        return;
    }
    state.modal = null;
    renderModal();
    await reloadAndRender(modal.id ? 'Service updated' : 'Service added to the catalog');
}

async function handleReviewSubmit(form) {
    const modal = state.modal;
    if (!modal || modal.type !== 'review' || modal.busy) return;
    const comment = String(new FormData(form).get('comment') || '').trim();
    modal.comment = comment;
    modal.busy = true;
    modal.error = '';
    renderModal();
    try {
        await api('/reviews', { method: 'POST', body: JSON.stringify({ bookingId: modal.bookingId, rating: modal.rating, comment }) });
    } catch (error) {
        modal.busy = false;
        modal.error = error.message;
        renderModal();
        return;
    }
    state.modal = null;
    renderModal();
    await reloadAndRender('Thanks! Your review is published');
}

async function handleNotesSubmit(form) {
    const modal = state.modal;
    if (!modal || modal.type !== 'notes' || modal.busy) return;
    const notes = String(new FormData(form).get('notes') || '').trim();
    modal.notes = notes;
    modal.busy = true;
    modal.error = '';
    renderModal();
    try {
        await api(`/bookings/${modal.bookingId}/notes`, { method: 'PATCH', body: JSON.stringify({ notes }) });
    } catch (error) {
        modal.busy = false;
        modal.error = error.message;
        renderModal();
        return;
    }
    state.modal = null;
    renderModal();
    await reloadAndRender('Job notes saved');
}

async function handlePasswordSubmit(form) {
    const msg = $('#password-msg');
    const showMsg = (text, ok = false) => {
        if (!msg) return;
        msg.className = `form-inline-msg ${ok ? 'ok' : 'error'}`;
        msg.innerHTML = `${icon(ok ? 'check-circle' : 'alert')}<span>${esc(text)}</span>`;
    };
    const fd = new FormData(form);
    const currentPassword = String(fd.get('currentPassword') || '');
    const newPassword = String(fd.get('newPassword') || '');
    const confirmPassword = String(fd.get('confirmPassword') || '');
    if (!currentPassword) return showMsg('Enter your current password.');
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
        return showMsg('New password must be at least 8 characters and include a letter and a number.');
    }
    if (newPassword !== confirmPassword) return showMsg('New passwords do not match.');
    if (newPassword === currentPassword) return showMsg('Choose a password that is different from your current one.');
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Updating…';
    try {
        const data = await api('/auth/password', { method: 'PATCH', body: JSON.stringify({ currentPassword, newPassword }) });
        form.reset();
        showMsg(data.message || 'Password updated successfully.', true);
        toast('Password updated successfully');
    } catch (error) {
        showMsg(error.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = original;
    }
}

async function handleDeleteAccountSubmit(form) {
    const modal = state.modal;
    if (!modal || modal.type !== 'delete-account' || modal.busy) return;
    const fd = new FormData(form);
    const values = { password: String(fd.get('password') || ''), confirmation: String(fd.get('confirmation') || '') };
    modal.form = values;
    if (!values.password) {
        modal.error = 'Enter your password to confirm.';
        renderModal();
        return;
    }
    if (values.confirmation.trim().toUpperCase() !== 'DELETE') {
        modal.error = 'Type DELETE (in capitals or lowercase) to confirm permanent removal.';
        renderModal();
        return;
    }
    modal.error = '';
    modal.busy = true;
    renderModal();
    try {
        const data = await api('/auth/account', { method: 'DELETE', body: JSON.stringify({ password: values.password, confirmation: values.confirmation }) });
        const name = state.me?.fullName?.split(' ')[0] || 'there';
        clearSession();
        state.modal = null;
        state.tab = '';
        state.landingMenu = false;
        renderModal();
        render();
        window.scrollTo({ top: 0 });
        toast(data.message || `Goodbye ${name} — your account was deleted`);
    } catch (error) {
        modal.busy = false;
        modal.error = error.message;
        renderModal();
    }
}

// ---------------------------------------------------------------------
// EVENT DELEGATION
// ---------------------------------------------------------------------
async function handleClick(event) {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target) return;

    if (target.matches('[data-backdrop]')) {
        if (state.modal && !state.modal.busy) closeModal();
        return;
    }

    // Clicking anywhere outside the open notification/account popover dismisses it.
    const outsideNotif = state.notifOpen && !target.closest('.notif-area');
    const outsideAccount = Boolean(state.accountMenu) && !target.closest('.account-area');
    if (outsideNotif || outsideAccount) {
        state.notifOpen = false;
        state.accountMenu = false;
        render();
    }

    const trigger = target.closest('[data-action]');
    if (!trigger) return;
    const action = trigger.dataset.action;
    const id = trigger.dataset.id;

    switch (action) {
        case 'open-auth': {
            const role = trigger.dataset.role || (state.modal?.type === 'auth' ? state.modal.role : 'Customer');
            openAuth(trigger.dataset.mode || 'login', role);
            break;
        }
        case 'close-modal':
            if (!state.modal?.busy) closeModal();
            break;
        case 'auth-mode': {
            if (!state.modal || state.modal.type !== 'auth') break;
            state.modal.mode = trigger.dataset.mode === 'register' ? 'register' : 'login';
            state.modal.error = '';
            state.modal.busy = false;
            renderModal();
            break;
        }
        case 'auth-role': {
            if (!state.modal || state.modal.type !== 'auth') break;
            state.modal.role = ROLE_META[trigger.dataset.role] ? trigger.dataset.role : 'Customer';
            state.modal.error = '';
            renderModal();
            break;
        }
        case 'demo-fill': {
            if (!state.modal || state.modal.type !== 'auth') break;
            const role = trigger.dataset.role;
            if (!ROLE_META[role]) break;
            state.modal.mode = 'login';
            state.modal.role = role;
            state.modal.error = '';
            state.modal.form = { fullName: '', phone: '', inviteCode: '', email: ROLE_META[role].demo.email, password: ROLE_META[role].demo.password };
            renderModal();
            break;
        }
        case 'toggle-password': {
            const wrap = trigger.closest('.input-wrap');
            const input = wrap?.querySelector('input');
            if (!input) break;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            trigger.innerHTML = icon(show ? 'eye-off' : 'eye');
            break;
        }
        case 'toggle-landing-menu':
            state.landingMenu = !state.landingMenu;
            render();
            break;
        case 'close-landing-menu':
            state.landingMenu = false;
            render();
            break;
        case 'landing-filter':
            state.landingServiceFilter = trigger.dataset.filter || 'All';
            updateLandingServices();
            break;
        case 'nav':
            await goTab(trigger.dataset.tab);
            break;
        case 'toggle-notif':
            state.notifOpen = !state.notifOpen;
            state.accountMenu = false;
            render();
            break;
        case 'toggle-account-menu': {
            const source = trigger.dataset.source || 'side';
            state.accountMenu = state.accountMenu === source ? false : source;
            state.notifOpen = false;
            render();
            break;
        }
        case 'toggle-mobile-nav':
            state.mobileNav = !state.mobileNav;
            state.accountMenu = false;
            state.notifOpen = false;
            render();
            break;
        case 'close-mobile-nav':
            state.mobileNav = false;
            state.accountMenu = false;
            render();
            break;
        case 'mark-all-read':
            try {
                await api('/notifications/read-all', { method: 'PATCH' });
                await reloadAndRender('All notifications marked as read');
            } catch (error) {
                toast(error.message);
            }
            break;
        case 'open-notification':
            await openNotification(id);
            break;
        case 'read-notification':
            try {
                await api(`/notifications/${id}/read`, { method: 'PATCH' });
                await reloadAndRender();
            } catch (error) {
                toast(error.message);
            }
            break;
        case 'delete-notification':
            try {
                await api(`/notifications/${id}`, { method: 'DELETE' });
                await reloadAndRender('Notification removed');
            } catch (error) {
                toast(error.message);
            }
            break;
        case 'logout':
            handleLogout();
            break;
        case 'open-delete-account':
            openDeleteAccountModal();
            break;
        case 'book-service':
            prepareBook(id);
            break;
        case 'pick-slot': {
            if (trigger.disabled) break;
            state.booking.time = trigger.dataset.time || '';
            render();
            break;
        }
        case 'refresh-recs':
            await refreshRecommendations();
            break;
        case 'cancel-booking': {
            const booking = state.bookings.find(item => String(item._id) === String(id));
            if (!booking) break;
            openConfirm({
                title: 'Cancel this booking?',
                message: `${booking.service?.name || 'This service'} on ${fmtDate(booking.appointmentDate)} at ${booking.appointmentTime} will be cancelled and the time slot released. Any pending payment will be voided.`,
                confirmLabel: 'Cancel booking',
                danger: true,
                iconName: 'ban',
                action: 'cancel-booking',
                payload: { id }
            });
            break;
        }
        case 'ops-set-status': {
            const status = trigger.dataset.status;
            if (status === 'Cancelled') {
                const booking = state.bookings.find(item => String(item._id) === String(id));
                openConfirm({
                    title: 'Cancel this booking?',
                    message: `${booking ? `${booking.service?.name || 'Booking'} for ${booking.customer?.fullName || 'the customer'} on ${fmtDate(booking.appointmentDate)} at ${booking.appointmentTime}` : 'This booking'} will be cancelled. The customer and any assigned mechanic are notified, and pending payments are voided.`,
                    confirmLabel: 'Cancel booking',
                    danger: true,
                    iconName: 'ban',
                    action: 'cancel-booking',
                    payload: { id }
                });
            } else if (status === 'Completed') {
                const booking = state.bookings.find(item => String(item._id) === String(id));
                openConfirm({
                    title: 'Mark booking as completed?',
                    message: `${booking ? `${booking.service?.name || 'Service'} for ${booking.customer?.fullName || 'the customer'}` : 'This booking'} will be closed as Completed. The customer is notified and can leave a review.`,
                    confirmLabel: 'Mark completed',
                    iconName: 'check-circle',
                    action: 'ops-complete',
                    payload: { id }
                });
            } else {
                await updateBookingStatus(id, status, status === 'Confirmed' ? 'Booking confirmed — customer notified' : 'Job started');
            }
            break;
        }
        case 'start-job':
            await updateBookingStatus(id, 'In Progress', 'Job started — customer notified');
            break;
        case 'complete-job': {
            const booking = state.bookings.find(item => String(item._id) === String(id));
            openConfirm({
                title: 'Mark job complete?',
                message: `${booking ? `${booking.service?.name || 'This job'} for ${booking.customer?.fullName || 'the customer'}` : 'This job'} will be closed as Completed. Make sure your notes are saved — the customer is notified and can rate the service.`,
                confirmLabel: 'Mark complete',
                iconName: 'check-circle',
                action: 'complete-job',
                payload: { id }
            });
            break;
        }
        case 'open-notes':
            openNotesModal(id);
            break;
        case 'write-review':
            openReviewModal(id);
            break;
        case 'pick-star': {
            if (!state.modal || state.modal.type !== 'review') break;
            state.modal.rating = Number(trigger.dataset.star) || 5;
            renderModal();
            break;
        }
        case 'delete-review': {
            const review = state.reviews.find(item => String(item._id) === String(id));
            openConfirm({
                title: 'Delete this review?',
                message: `${review ? `The ${review.rating}-star review from ${review.customer?.fullName || 'this customer'} for ${review.service?.name || 'a service'}` : 'This review'} will be permanently removed from the workshop ratings.`,
                confirmLabel: 'Delete review',
                danger: true,
                iconName: 'trash',
                action: 'delete-review',
                payload: { id }
            });
            break;
        }
        case 'add-service':
            openServiceModal(null);
            break;
        case 'edit-service':
            openServiceModal(id);
            break;
        case 'toggle-service': {
            const available = trigger.dataset.available === 'true';
            try {
                await api(`/services/${id}`, { method: 'PATCH', body: JSON.stringify({ isAvailable: available }) });
                await reloadAndRender(available ? 'Service is now visible and bookable' : 'Service hidden from customers');
            } catch (error) {
                toast(error.message);
            }
            break;
        }
        case 'delete-service': {
            const service = getService(id);
            openConfirm({
                title: 'Delete this service?',
                message: `“${service?.name || 'This service'}” will be removed from the catalog. Existing bookings keep their history, but customers can no longer book it.`,
                confirmLabel: 'Delete service',
                danger: true,
                iconName: 'trash',
                action: 'delete-service',
                payload: { id }
            });
            break;
        }
        case 'payment-status':
            await updatePaymentStatus(id, trigger.dataset.status);
            break;
        case 'team-toggle-status': {
            const user = state.users.find(item => String(item._id) === String(id));
            const nextStatus = trigger.dataset.status;
            if (nextStatus === 'Blocked') {
                openConfirm({
                    title: `Block ${user?.fullName || 'this account'}?`,
                    message: `${user?.fullName || 'This user'} will be signed out and unable to sign in until you reactivate the account. Their existing bookings and records are kept.`,
                    confirmLabel: 'Block account',
                    danger: true,
                    iconName: 'ban',
                    action: 'team-status',
                    payload: { id, status: 'Blocked' }
                });
            } else {
                await updateUser(id, { status: 'Active' });
            }
            break;
        }
        case 'confirm-action':
            await handleConfirmAction();
            break;
        case 'service-filter':
            state.serviceFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'booking-filter':
            state.bookingFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'ops-booking-filter':
        case 'ops-filter':
            state.opsBookingFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'job-filter':
            state.jobFilter = trigger.dataset.filter || 'Active';
            render();
            break;
        case 'pay-filter':
            state.payFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'rating-filter':
            state.ratingFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'notif-filter':
            state.notifFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'team-filter':
            state.teamFilter = trigger.dataset.filter || 'All';
            render();
            break;
        case 'open-chat': {
            const prompt = trigger.dataset.prompt || '';
            if (!state.chat.open) openChat();
            if (prompt) await sendChat(prompt);
            break;
        }
        case 'close-chat':
            closeChat();
            break;
        case 'clear-chat':
            state.chat.messages = [];
            state.chat.suggestions = [];
            state.chat.error = '';
            initChatWelcome(true);
            renderChat();
            break;
        case 'chat-suggestion':
            if (!state.chat.open) openChat();
            await sendChat(trigger.dataset.text || '');
            break;
        default:
            break;
    }
}

function handleChange(event) {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    if (el.id === 'book-date') {
        state.booking.date = el.value || '';
        loadSlots();
        return;
    }
    if (el.id === 'book-service') {
        state.booking.serviceId = el.value;
        state.booking.time = '';
        render();
        return;
    }
    if (el.name === 'paymentMethod' && el.type === 'radio') {
        state.booking.paymentMethod = el.value;
        render();
        return;
    }
    const changeType = el.dataset.change;
    if (changeType === 'assign-mechanic') {
        assignMechanic(el.dataset.id, el.value);
    } else if (changeType === 'team-role') {
        const user = state.users.find(item => String(item._id) === String(el.dataset.id));
        if (!user || user.role === el.value) return;
        if (user.role === 'Admin' && el.value !== 'Admin') {
            // Re-render first so the select shows the current role until confirmed.
            render();
            openConfirm({
                title: `Change ${user.fullName}’s role to ${el.value}?`,
                message: 'This immediately changes what the account can access. At least one active administrator must always remain.',
                confirmLabel: `Change to ${el.value}`,
                iconName: 'shield-check',
                action: 'team-role-change',
                payload: { id: user._id, role: el.value }
            });
            return;
        }
        updateUser(el.dataset.id, { role: el.value });
    }
}

function handleInput(event) {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    if (el.id === 'chat-input') {
        state.chat.draft = el.value;
        return;
    }
    if (!state.modal) return;
    if (state.modal.type === 'auth' && el.closest('form[data-form="auth"]') && el.name) {
        state.modal.form[el.name] = el.value;
    } else if (state.modal.type === 'review' && el.id === 'review-comment') {
        state.modal.comment = el.value;
    } else if (state.modal.type === 'notes' && el.id === 'job-notes') {
        state.modal.notes = el.value;
    } else if (state.modal.type === 'service' && el.name) {
        state.modal.form[el.name] = el.type === 'checkbox' ? (el.checked ? 'true' : 'false') : el.value;
    } else if (state.modal.type === 'delete-account' && el.name) {
        state.modal.form[el.name] = el.value;
    }
}

function handleKeydown(event) {
    if (event.key !== 'Escape') return;
    if (state.modal) {
        if (!state.modal.busy) closeModal();
        return;
    }
    if (state.notifOpen || state.accountMenu) {
        state.notifOpen = false;
        state.accountMenu = false;
        render();
        return;
    }
    if (state.chat.open) {
        closeChat();
        return;
    }
    if (state.landingMenu || state.mobileNav) {
        state.landingMenu = false;
        state.mobileNav = false;
        render();
    }
}

async function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const formType = form.dataset.form;
    if (!formType) return;
    event.preventDefault();
    switch (formType) {
        case 'auth':
            await handleAuthSubmit(form);
            break;
        case 'delete-account':
            await handleDeleteAccountSubmit(form);
            break;
        case 'service':
            await handleServiceSubmit(form);
            break;
        case 'booking':
            await handleBookingSubmit(form);
            break;
        case 'review':
            await handleReviewSubmit(form);
            break;
        case 'notes':
            await handleNotesSubmit(form);
            break;
        case 'password':
            await handlePasswordSubmit(form);
            break;
        case 'chat':
            await sendChat(state.chat.draft);
            break;
        default:
            break;
    }
}

// ---------------------------------------------------------------------
// BOOT
// ---------------------------------------------------------------------
async function boot() {
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleChange);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('submit', handleSubmit);

    await loadPublicData();
    if (state.token) {
        try {
            await loadData();
            if (!state.me) clearSession();
        } catch (error) {
            console.warn('Session restore failed:', error.message);
            clearSession();
        }
    }
    state.booted = true;
    render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();


