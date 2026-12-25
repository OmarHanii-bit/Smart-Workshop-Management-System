# New Care — Smart Workshop

A full-stack workshop management platform for **New Care Car Repair Shop**: a public marketing site plus four role-based workspaces (Customer, Mechanic, Manager, Admin) with live booking operations, payments, verified ratings, smart recommendations, notifications and an AI assistant powered by Google Gemini with a built-in data-aware fallback.

Built with **vanilla HTML/CSS/JavaScript** on the front end and **Node.js, Express and MongoDB** on the back end — no build step, no frontend framework.

---

## Highlights

- **One product, four focused workspaces**
  - **Customer** — book services with live slot availability, track a visual booking timeline, view receipts, cancel upcoming visits, rate completed jobs and get personalised recommendations.
  - **Mechanic** — see assigned jobs only, read customer contact details, add work notes, start confirmed jobs and mark them complete.
  - **Manager** — confirm and progress bookings, assign mechanics, verify payments, manage the service catalog, moderate reviews and monitor a live operations dashboard.
  - **Admin** — everything a Manager can do plus team & access control (roles, blocking accounts, last-admin protection).
- **New Care AI assistant** — context-aware chat grounded in the signed-in user's live workshop data (bookings, jobs, payments, recommendations, ratings). Uses **Google Gemini** when `GEMINI_API_KEY` is set, and automatically falls back to a deterministic local engine when no key is configured or the API call fails.
- **Smart recommendations** — customers receive three explained picks scored against service history, maintenance intervals, verified ratings and workshop demand.
- **Notifications** — booking, job, payment, review and account events create in-app notifications with unread badges, a quick popover and a full notification center.
- **Verified ratings** — one review per completed booking; customers can only rate jobs that are marked `Completed`; managers and admins can moderate reviews.
- **Account security** — sign up / sign in for all four roles, JWT sessions, bcrypt password hashing, password change and self-service permanent account deletion with role-specific cleanup rules.
- **Professional English-only UI** — dark charcoal + electric cyan design language, white contrast sections, local fonts (Manrope, Sora, JetBrains Mono), responsive from 360 px to ultrawide, reduced-motion support and keyboard-friendly dialogs.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla JavaScript SPA (`app.js`), hand-written CSS (`style.css`), single `index.html` |
| Backend | Node.js 20+, Express 5 |
| Database | MongoDB (local or MongoDB Atlas) via Mongoose |
| Auth | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` |
| AI | Google Gemini REST API (`GEMINI_MODEL`, default `gemini-2.5-flash`) with local fallback |
| Fonts | Self-hosted WOFF2: Manrope, Sora, JetBrains Mono (SIL Open Font License) |

---

## Project structure

```text
smart-workshop/
├── index.html                  # App shell (LTR, English)
├── app.js                      # Full SPA: landing, auth, four workspaces, chat, modals
├── style.css                   # Design system, components, responsive rules
├── images/                     # Logo, backdrop and workshop photography
├── fonts/                      # Self-hosted Latin WOFF2 font files
├── backend/
│   ├── server.js               # Express app, static hosting, security headers, API mounts
│   ├── db.js                   # Mongoose connection
│   ├── seed.js                 # Idempotent demo data (accounts, services, bookings, reviews…)
│   ├── .env.example            # Environment template
│   ├── middleware/auth.js      # protect / allow / opsOnly / adminOnly
│   ├── models/                 # User, Service, Booking, Payment, Review, Notification
│   ├── routes/                 # auth, services, bookings, payments, reviews, users, dashboard,
│   │                           # notifications, recommendations, chat
│   └── utils/                  # notifications helper, recommendation engine, account deletion
└── package.json
```

---

## Getting started

### 1. Prerequisites

- **Node.js 20+** and npm
- A MongoDB database: either a local MongoDB server (`mongodb://127.0.0.1:27017/smart_workshop`) or a free **MongoDB Atlas** cluster

### 2. Install dependencies

```powershell
npm install
```

### 3. Configure environment variables

```powershell
Copy-Item backend/.env.example backend/.env
```

Then edit `backend/.env`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port (default `4000`) |
| `MONGO_URI` | Yes | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Yes | Long random secret used to sign session tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime, e.g. `1d` (default `1d`) |
| `STAFF_INVITE_CODE` | Recommended | Invite code required to self-register **Manager** or **Admin** accounts |
| `GEMINI_API_KEY` | No | Enables live Google Gemini replies. Leave empty to use the built-in local assistant engine |
| `GEMINI_MODEL` | No | Gemini model name (default `gemini-2.5-flash`) |

> `backend/.env` is git-ignored — never commit real credentials.

### 4. Seed demo data

```powershell
npm run seed
```

The seed script is **idempotent**: it safely upserts the demo accounts, 9 services across 5 categories, 10 completed history records with paid invoices and reviews, 4 upcoming bookings, and sample notifications for every role.

### 5. Run

```powershell
npm start        # production-style start
npm run dev      # auto-reload with nodemon
```

Open **http://localhost:4000** in your browser. Do not open `index.html` directly — the app needs the Express server for static files and `/api`.

---

## Demo accounts

The sign-in dialog has **Demo access** shortcuts that fill these credentials in one click.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@smartworkshop.test` | `Admin123!` |
| Manager | `manager@smartworkshop.test` | `Manager123!` |
| Mechanic | `mechanic@smartworkshop.test` | `Mechanic123!` |
| Customer | `customer@smartworkshop.test` | `Customer123!` |

Additional seeded accounts: `youssef@smartworkshop.test` (Mechanic), `salma@smartworkshop.test`, `ahmed@smartworkshop.test`, `laila@smartworkshop.test` (Customers, password `Customer123!`).

> Change these passwords (or delete the demo accounts) before any real deployment.

### Creating new accounts

- **Customer** and **Mechanic**: open self-registration from the sign-up dialog.
- **Manager** and **Admin**: require the `STAFF_INVITE_CODE` configured on the server. If the variable is empty, staff self-registration is disabled.

---

## Booking, payment & review rules

- **Booking lifecycle:** `Pending → Confirmed → In Progress → Completed`, with `Cancelled` available from `Pending`, `Confirmed` and `In Progress`.
  - Customers submit bookings (`Pending`) and may cancel their own `Pending` or `Confirmed` bookings.
  - Managers and Admins can move bookings through any valid transition and assign/unassign active mechanics.
  - Mechanics can only progress jobs **assigned to them**: `Confirmed → In Progress → Completed`, and edit notes on their jobs.
- **Availability** is validated on the server: within opening hours (Sat–Thu 9:00–20:00, Fri 13:00–20:00), not in the past, and no overlap with existing bookings (considering each service's duration).
- **Payments** are records in **EGP** using one of three methods: **Cash**, **InstaPay** or **Vodafone Cash**. No payment gateway is connected.
  - Electronic payments start as `Pending` and are verified manually by a Manager/Admin (`Paid`), or voided (`Failed`).
  - Cancelling a booking voids any still-pending payment; paid invoices stay in history.
- **Reviews** require a `Completed` booking and are limited to one per booking. Deleting a review is reserved for Managers/Admins.
- **Account deletion** requires the current password and typing `DELETE`:
  - Customers: profile, bookings, payments and reviews are removed; slots are released.
  - Mechanics: active assignments are released and managers are notified.
  - Managers/Admins: access and notifications are removed; the last active Admin is protected and self-blocking/demotion is prevented.

---

## AI assistant

- Chat lives in a floating panel available in every workspace and is **backend-only** — the Gemini API key never reaches the browser.
- When `GEMINI_API_KEY` is present, each request sends the user's message, recent conversation history and a compact JSON snapshot of *their* workshop context to the Gemini API.
- Without a key (or if Gemini fails), the server answers with a local rule-based engine that reads the same context — booking summaries, recommendations, payment methods, opening hours, job queues and operations KPIs.
- The panel status line (and `GET /api/chat/status`) reports whether Gemini is connected (`Smart local mode` vs `Gemini · <model>`).

---

## API overview

All `/api` routes return JSON. Protected routes expect `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check + `geminiConfigured` flag |
| POST | `/api/auth/register` | Public | Register Customer/Mechanic (Manager/Admin need `inviteCode`) |
| POST | `/api/auth/login` | Public | Sign in (email, password, optional role check) |
| GET | `/api/auth/me` | Signed in | Current profile |
| PATCH | `/api/auth/password` | Signed in | Change password (requires current password) |
| DELETE | `/api/auth/account` | Signed in | Permanently delete own account |
| GET | `/api/services` | Public | List services |
| POST | `/api/services` | Manager/Admin | Create service |
| PATCH | `/api/services/:id` | Manager/Admin | Update service / toggle availability |
| DELETE | `/api/services/:id` | Manager/Admin | Remove service |
| GET | `/api/bookings` | Signed in | Own bookings (Customer), assigned jobs (Mechanic), all (Manager/Admin) |
| GET | `/api/bookings/availability?date=YYYY-MM-DD` | Signed in | Occupied `{ time, duration }` slots for a date |
| POST | `/api/bookings` | Customer | Create booking + payment record |
| PATCH | `/api/bookings/:id/cancel` | Owner / Manager / Admin | Cancel booking, release slot, void pending payment |
| PATCH | `/api/bookings/:id/assign` | Manager/Admin | Assign or unassign a mechanic |
| PATCH | `/api/bookings/:id/status` | Manager/Admin/Mechanic | Advance status (mechanics limited to own jobs) |
| PATCH | `/api/bookings/:id/notes` | Manager/Admin/Mechanic | Save job notes |
| GET | `/api/payments` | Customer (own) / Manager / Admin | List payments |
| PATCH | `/api/payments/:id/status` | Manager/Admin | Mark `Paid`, `Pending` or `Failed` |
| GET | `/api/reviews` | Public | List reviews (optional `?serviceId=`) |
| POST | `/api/reviews` | Customer | Rate a completed booking once |
| DELETE | `/api/reviews/:id` | Manager/Admin | Remove a review |
| GET | `/api/users/mechanics` | Manager/Admin | Active mechanics with current workload |
| GET | `/api/users` | Admin | List all accounts |
| PATCH | `/api/users/:id` | Admin | Change role or block/reactivate an account |
| GET | `/api/dashboard` | Manager/Admin | KPIs, status counts, top services, payment mix, monthly revenue, ratings |
| GET | `/api/notifications` | Signed in | List notifications + unread count |
| PATCH | `/api/notifications/read-all` | Signed in | Mark all as read |
| PATCH | `/api/notifications/:id/read` | Signed in | Mark one as read |
| DELETE | `/api/notifications/:id` | Signed in | Delete a notification |
| GET | `/api/recommendations` | Customer | Three personalised, explained service picks |
| GET | `/api/chat/status` | Signed in | AI provider status (`configured`, `provider`, `model`) |
| POST | `/api/chat` | Signed in | Send a message `{ message, history }`, returns `{ reply, source, model, suggestions }` |

---

## Design notes

- **Palette:** near-black/charcoal surfaces (`#050708`), electric cyan/blue accents (`#22d3ee`, `#3b82f6`), white contrast sections for the workshop story.
- **Typography:** Sora for display headings, Manrope for body copy, JetBrains Mono for technical labels — all served locally from `fonts/`.
- **Branding:** `images/logo.png` (cropped as a brand tile) and `images/background.jpg` (auth visual).
- **Photography:** `images/hero-car.jpg`, `images/detailing.jpg`, `images/mechanic.jpg` and `images/workshop.jpg` are sourced from [Unsplash](https://unsplash.com) under the Unsplash License and used as illustrative workshop imagery.

---

## Security notes

- Passwords are hashed with bcrypt (cost 12); JWTs are signed server-side and expire according to `JWT_EXPIRES_IN`.
- Staff roles are protected by a server-side invite code; only Admins can change roles or block accounts, and the last active Admin cannot be removed or demoted.
- Baseline headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are set; user-generated text is escaped before rendering.
- This is a complete portfolio/management application, not a hardened payment platform: there is no email verification, rate limiting or real payment gateway. Add those before handling production traffic.

---

## Troubleshooting

- **`MONGO_URI is missing`** — create `backend/.env` from `backend/.env.example` and set `MONGO_URI` and `JWT_SECRET`.
- **`Could not connect to any servers in your MongoDB Atlas cluster`** — your current IP is not whitelisted. Add it under *Atlas → Network Access*, or use a local MongoDB instance.
- **`ECONNREFUSED 127.0.0.1:27017`** — local MongoDB is not running.
- **Port already in use** — change `PORT` in `backend/.env` and restart.
- **AI replies say "Smart local mode"** — `GEMINI_API_KEY` is empty or invalid; the assistant still works using local data-aware answers.
- **Manager/Admin sign-up says staff registration is not configured** — set `STAFF_INVITE_CODE` in `backend/.env` and restart the server.

---

## Credits

Built by **Omar Hani** for New Care Car Repair Shop. Fonts by Google Fonts (SIL OFL). Photography from Unsplash.
