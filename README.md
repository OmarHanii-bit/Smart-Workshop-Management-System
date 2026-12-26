# New Care — Smart Workshop

A full-stack workshop management platform for **New Care Car Repair Shop**: a public marketing site plus four role-based workspaces (Customer, Mechanic, Manager, Admin) with live booking operations, payments, verified ratings, smart recommendations, notifications, a customization studio and an AI assistant powered by Google Gemini with a built-in data-aware fallback.

Built with **vanilla HTML/CSS/JavaScript** on the front end and **Node.js, Express and MongoDB** on the back end — no build step, no frontend framework. The Express server serves both the SPA and the JSON API, so the whole product deploys as a single Node web service.

---

## Highlights

- **One product, four focused workspaces**
  - **Customer** — book services with live slot availability, track a visual booking timeline, view receipts, cancel upcoming visits, rate completed jobs and get personalised recommendations.
  - **Mechanic** — see assigned jobs only, read customer contact details, add work notes, start confirmed jobs and mark them complete.
  - **Manager** — confirm and progress bookings, assign mechanics, verify payments, manage the service catalog, moderate reviews and monitor a live operations dashboard.
  - **Admin** — everything a Manager can do plus team & access control (roles, blocking accounts, last-admin protection).
- **Service catalog with a customization studio** — 15 services across 6 categories: Maintenance, Diagnostics, Detailing, Protection, Tires & Alignment and **Customization** (spoilers & body styling, infotainment screen upgrade, ambient lighting kit, colour swap & wrap, LED headlight upgrade, window tint & film).
- **New Care AI assistant** — context-aware chat grounded in the signed-in user's live workshop data (bookings, jobs, payments, recommendations, ratings) and able to explain the customization services. Uses **Google Gemini** when `GEMINI_API_KEY` is set, and automatically falls back to a deterministic local engine when no key is configured or the API call fails.
- **Smart recommendations** — customers receive three explained picks that balance core care, appearance care and personalization, scored against service history, maintenance intervals, verified ratings and workshop demand.
- **Notifications** — booking, job, payment, review and account events create in-app notifications with unread badges, a quick popover and a full notification center.
- **Verified ratings** — one review per completed booking; customers can only rate jobs that are marked `Completed`; managers and admins can moderate reviews.
- **Account security** — sign up / sign in for all four roles, JWT sessions, bcrypt password hashing, password change and self-service permanent account deletion with role-specific cleanup rules.
- **Professional English-only UI** — dark charcoal + electric cyan design language, white contrast sections, local fonts (Manrope, Sora, JetBrains Mono), responsive from 360 px to ultrawide, reduced-motion support and keyboard-friendly dialogs.
- **Deployment-ready** — one Node service, health check at `/api/health`, Render Blueprint (`render.yaml`), `Procfile` and Node version pin (`.node-version`).

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla JavaScript SPA (`app.js`), hand-written CSS (`style.css`), single `index.html` |
| Backend | Node.js 20+ (22 recommended), Express 5 |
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
├── render.yaml                 # Render Blueprint (single Node web service + health check)
├── Procfile                    # Generic web process definition for Node hosts
├── .node-version               # Node 22 runtime pin for hosting platforms
├── backend/
│   ├── server.js               # Express app, static hosting, security headers, API mounts
│   ├── db.js                   # Mongoose connection
│   ├── seed.js                 # Idempotent demo data (accounts, services, bookings, reviews…)
│   ├── .env.example            # Environment template
│   ├── middleware/auth.js      # protect / allow / opsOnly / adminOnly
│   ├── models/                 # User, Service, Booking, Payment, Review, Notification
│   ├── routes/                 # auth, services, bookings, payments, reviews, users, dashboard,
│   │                           # notifications, recommendations, chat
│   └── utils/                  # categories, notifications helper, recommendation engine, account deletion
└── package.json
```

---

## Run it in the VS Code terminal (execution guide)

You need **Node.js 20+** with npm and a **MongoDB** database (local MongoDB server or a free MongoDB Atlas cluster).

1. **Open the right folder in VS Code**
   - `File → Open Folder…` and choose the folder that **directly contains `package.json`** (the repository root — on this machine `C:\smart-workshop`).
   - Do not open a parent folder or a nested copy: every `npm` command must run where `package.json` lives.
   - Open the integrated terminal with `` Ctrl+` `` (or `Terminal → New Terminal`) and confirm you are in the right place:

     ```powershell
     Test-Path .\package.json   # must return True
     Get-Location
     ```

2. **Confirm Node and install dependencies**

   ```powershell
   node -v
   npm install
   ```

3. **Create or keep the backend environment file**

   ```powershell
   if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
   ```

   > Skip the copy if `backend/.env` already exists so you do not overwrite your own `MONGO_URI` or secrets. Edit `backend/.env` and check it contains:

   - `MONGO_URI` — either a local MongoDB (`mongodb://127.0.0.1:27017/smart_workshop`) or your Atlas connection string (`mongodb+srv://<user>:<password>@<cluster>/smart_workshop?retryWrites=true&w=majority`).

   - `MONGO_URI` — either a local MongoDB (`mongodb://127.0.0.1:27017/smart_workshop`) or your Atlas connection string (`mongodb+srv://<user>:<password>@<cluster>/smart_workshop?retryWrites=true&w=majority`).
   - `JWT_SECRET` — any long random string. Generate one with:

     ```powershell
     node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
     ```

   - `STAFF_INVITE_CODE` — change the example value; it is required to self-register Manager or Admin accounts.
   - `GEMINI_API_KEY` — optional. Leave empty to run the built-in local assistant engine.

   > For **MongoDB Atlas**: open your cluster → **Network Access** → add your current public IP (or `0.0.0.0/0` for a throwaway demo), and make sure the database user in `MONGO_URI` has read/write access.

4. **Seed the demo data** (safe to re-run — the seed is idempotent)

   ```powershell
   npm run seed
   ```

   Expected tail of the output:

   ```text
   Services: 15 | Completed history: 14 | Upcoming: 5
   ```

5. **Start the server**

   ```powershell
   npm start        # production-style start
   npm run dev      # auto-reload with nodemon
   ```

6. **Open the app** at **http://localhost:4000** (or your `PORT` value).

   Do not open `index.html` directly — the app needs the Express server for static files and `/api`.

Optional syntax check:

```powershell
npm run check
```

> On macOS/Linux the only difference is creating the env file with `cp backend/.env.example backend/.env`.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port (default `4000`; hosting platforms usually inject their own) |
| `MONGO_URI` | Yes | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Yes | Long random secret used to sign session tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime, e.g. `1d` (default `1d`) |
| `STAFF_INVITE_CODE` | Recommended | Invite code required to self-register **Manager** or **Admin** accounts |
| `GEMINI_API_KEY` | No | Enables live Google Gemini replies. Leave empty to use the built-in local assistant engine |
| `GEMINI_MODEL` | No | Gemini model name (default `gemini-2.5-flash`) |
| `GEMINI_API_BASE_URL` | No | Override the Gemini REST base URL (default `https://generativelanguage.googleapis.com`); useful for a proxy or gateway |

> `backend/.env` is git-ignored — never commit real credentials.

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

## Services and seeded data

`npm run seed` creates **8 accounts** (1 Admin, 1 Manager, 2 Mechanics, 4 Customers), **15 services** across **6 categories**, **19 bookings/payments** (14 completed, 3 confirmed, 2 pending), **13 reviews** and **9 notifications**.

| Category | Services |
|---|---|
| Maintenance (3) | Engine Oil & Filter Change (EGP 450 · 30 min), Brake Inspection & Service (EGP 300 · 45 min), AC Performance Service (EGP 850 · 60 min) |
| Diagnostics (2) | Full Vehicle Diagnostic (EGP 600 · 60 min), Battery & Electrical Check (EGP 300 · 30 min) |
| Detailing (2) | Premium Interior Detailing (EGP 1,200 · 120 min), Paint Correction & Polish (EGP 2,200 · 180 min) |
| Protection (1) | Ceramic Coating (EGP 3,500 · 240 min) |
| Tires & Alignment (1) | Tire Rotation & Alignment (EGP 700 · 60 min) |
| **Customization (6)** | Spoilers & Body Styling (EGP 4,500 · 180 min), Infotainment Screen Upgrade (EGP 6,500 · 120 min), Ambient Lighting Kit (EGP 2,800 · 90 min), Color Swap & Wrap (EGP 12,500 · 360 min), LED Headlight Upgrade (EGP 3,200 · 90 min), Window Tint & Film (EGP 2,400 · 120 min) |

Seeded history includes customization work so the demo shows the full lifecycle: **Ambient Lighting Kit** (Salma, 5★), **LED Headlight Upgrade** (Ahmed, 5★), **Color Swap & Wrap** (Laila, 4★), plus an upcoming confirmed **Window Tint & Film** booking (Laila, mechanic Youssef, Vodafone Cash). The demo customer Omar Khaled has one completed **Full Vehicle Diagnostic** waiting for his review.

---

## Booking, payment & review rules

- **Booking lifecycle:** `Pending → Confirmed → In Progress → Completed`, with `Cancelled` available from `Pending`, `Confirmed` and `In Progress`.
  - Customers submit bookings (`Pending`) and may cancel their own `Pending` or `Confirmed` bookings.
  - Managers and Admins can move bookings through any valid transition and assign/unassign active mechanics.
  - Mechanics can only progress jobs **assigned to them**: `Confirmed → In Progress → Completed`, and edit notes on their jobs.
- **Availability** is validated on the server:
  - Opening hours: **Saturday–Thursday 9:00 AM–8:00 PM**, **Friday 1:00–8:00 PM**.
  - The whole service must finish by closing time (`8:00 PM`), so long jobs (e.g. the 6-hour Color Swap & Wrap) start earlier in the day.
  - Bookings cannot be in the past and cannot overlap existing bookings, considering each service's duration.
  - Cancelling a booking releases its slot immediately.
- **Payments** are records in **EGP** using one of three methods: **Cash**, **InstaPay** or **Vodafone Cash**. No payment gateway is connected.
  - Electronic payments start as `Pending` and are verified manually by a Manager/Admin (`Paid`), or voided (`Failed`).
  - Cash payments are recorded as `Pending` until marked `Paid` by the workshop.
  - Cancelling a booking voids any still-pending payment; paid invoices stay in history.
- **Reviews** require a `Completed` booking and are limited to one per booking. Deleting a review is reserved for Managers/Admins.
- **Account deletion** requires the current password and typing `DELETE`:
  - Customers: profile, bookings, payments and reviews are removed; slots are released.
  - Mechanics: active assignments are released and managers are notified.
  - Managers/Admins: access and notifications are removed; the last active Admin is protected and self-blocking/demotion is prevented.

---

## Smart recommendations

`GET /api/recommendations` returns three explained picks per customer. The engine scores every available service (verified rating, booking popularity, category freshness, maintenance recency, pending bookings, history fit and personalization bonuses) and then picks a **balanced mix**:

1. **Core care** — best-scoring service from Maintenance, Diagnostics or Tires & Alignment.
2. **Appearance care** — best-scoring service from Detailing or Protection.
3. **Personalization** — best-scoring service from **Customization**.

The first pass picks the top service from each group; remaining slots (if any) are filled by score with category variety. Customization picks get service-specific copy, for example *Ambient Lighting Kit — “Cabin mood upgrade”*, *LED Headlight Upgrade — “See further”* or *Color Swap & Wrap — “New look, no repaint”*. New customers with no history still see one pick from every group.

---

## AI assistant

- Chat lives in a floating panel available in every workspace and is **backend-only** — the Gemini API key never reaches the browser.
- When `GEMINI_API_KEY` is present, each request sends the user's message, recent conversation history and a compact JSON snapshot of *their* workshop context to the Gemini API. The system prompt covers bookings, payments, mechanics, reviews, opening hours, the full service menu (including customization) and personalized recommendations.
- Without a key (or if Gemini fails), the server answers with a local rule-based engine that reads the same context — booking summaries, recommendations (including the customization pick), customization service lists, payment methods, opening hours, job queues and operations KPIs.
- The panel status line (and `GET /api/chat/status`) reports whether Gemini is connected (`Smart local mode` vs `Gemini · <model>`).
- `GEMINI_API_BASE_URL` can point the backend at a compatible gateway or mock server for testing; leave it unset in production.

---

## Deployment

The app ships as **one Node web service** — Express serves the SPA, static assets and `/api` on the same origin. Every deployment needs its own `MONGO_URI` and secrets; no public URL is hard-coded in the repository.

### Option A — Render Blueprint (recommended for a permanent URL)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/OmarHanii-bit/Smart-Workshop-Management-System)

1. **Push this repository to GitHub** (already configured for `OmarHanii-bit/Smart-Workshop-Management-System`).
2. **Prepare MongoDB Atlas**:
   - Create a free cluster and a database user with read/write access.
   - Under **Network Access**, allow Render. Free Render services use dynamic outbound IPs, so add `0.0.0.0/0` for a demo (or Render's static outbound IPs on a paid instance).
3. **Create the service from the blueprint**:
   - Open the Render dashboard → **New → Blueprint** (or the deploy link `https://render.com/deploy?repo=https://github.com/OmarHanii-bit/Smart-Workshop-Management-System`).
   - Connect the repository. Render reads [`render.yaml`](render.yaml) and asks for the values marked `sync: false`:
     - `MONGO_URI` — your Atlas connection string (database name e.g. `smart_workshop`).
     - `STAFF_INVITE_CODE` — your staff sign-up code.
     - `GEMINI_API_KEY` — optional; leave empty to use the local assistant engine.
   - `JWT_SECRET` is generated automatically. `NODE_ENV=production`, `JWT_EXPIRES_IN=1d`, `GEMINI_MODEL=gemini-2.5-flash` are preset, and `.node-version` pins Node 22.
4. **Deploy** — Render runs `npm ci --omit=dev` and `npm start`, then checks `/api/health`.
5. **Seed the demo data once** (choose one):
   - **Render Shell** (service → *Shell* tab): `npm run seed`.
   - **From your machine against Atlas**: in the project folder run

     ```powershell
     $env:MONGO_URI='mongodb+srv://<user>:<password>@<cluster>/smart_workshop?retryWrites=true&w=majority'
     npm run seed
     Remove-Item Env:MONGO_URI
     ```

     (Atlas must also allow your machine's IP while you run this.)
6. Open the service URL shown in Render, e.g. `https://new-care-smart-workshop.onrender.com`.

> Render's free plan spins the service down after idle periods, so the first request after a pause can take up to a minute to wake. Use a paid instance and remove the demo accounts/passwords for production traffic.

### Option B — Any Node host (Railway, Fly.io, VPS, etc.)

**Railway (app + database in one project):**

1. Create a Railway project → **Deploy from GitHub repo** → choose `OmarHanii-bit/Smart-Workshop-Management-System`.
2. Add **+ New → Database → MongoDB** to the same project.
3. Open the web service → **Variables** and add:
   - `MONGO_URI` = `${{ MongoDB.MONGO_URL }}` (or copy the MongoDB service's connection URL)
   - `JWT_SECRET` = a long random string
   - `STAFF_INVITE_CODE` = your staff sign-up code
   - `GEMINI_API_KEY` = optional
4. Open the web service → **Settings → Networking → Generate Domain**.
5. In the service shell (or from your machine with the Railway `MONGO_URI`), run `npm run seed` once.
6. Open the generated `https://…up.railway.app` URL.

**Other Node hosts (Fly.io, VPS, etc.):**

- **Build:** `npm ci --omit=dev`
- **Start:** `npm start` (also declared in `Procfile`)
- **Health check:** `/api/health`
- **Port:** the server reads `PORT` from the environment (default `4000`)
- **Environment variables:** `MONGO_URI`, `JWT_SECRET`, `STAFF_INVITE_CODE` (recommended), optional `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_API_BASE_URL`, `JWT_EXPIRES_IN`
- **Seed once** after the first deploy: `npm run seed` with the production `MONGO_URI`
- Do not upload `backend/.env` — set variables in the host dashboard

### Option C — Temporary public preview from your machine (no hosting account)

If you need a shareable `https://…` link immediately and do not have hosting credentials yet, keep the server running locally and expose it with a Cloudflare quick tunnel:

```powershell
# terminal 1 (repo root, package.json present)
npm start

# terminal 2
cloudflared tunnel --no-autoupdate --protocol http2 --url http://localhost:4000
```

Cloudflare prints a public `https://<random>.trycloudflare.com` URL. Requests to that URL reach your local Express server and its API. This is only a temporary preview: the link works while both the local server and tunnel process stay running, and it changes every time you start a new quick tunnel. For a permanent address, use Option A or B.

### Deployment checklist

- [ ] MongoDB Atlas IP access list includes the host (or `0.0.0.0/0` for a demo)
- [ ] `MONGO_URI`, `JWT_SECRET`, `STAFF_INVITE_CODE` set on the host
- [ ] `GEMINI_API_KEY` set if live Gemini replies are wanted
- [ ] `npm run seed` run once against the production database
- [ ] `GET /api/health` returns `{"status":"ok",...}`
- [ ] Demo passwords changed or demo users removed; `STAFF_INVITE_CODE` changed from the example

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
| POST | `/api/services` | Manager/Admin | Create service (category must be one of the 6 shared categories) |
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
| GET | `/api/recommendations` | Customer | Three personalised, explained service picks (core care, appearance care, personalization) |
| GET | `/api/chat/status` | Signed in | AI provider status (`configured`, `provider`, `model`) |
| POST | `/api/chat` | Signed in | Send a message `{ message, history }`, returns `{ reply, source, model, suggestions }` |

---

## Design notes

- **Palette:** near-black/charcoal surfaces (`#050708`), electric cyan/blue accents (`#22d3ee`, `#3b82f6`), white contrast sections for the workshop story, rose accents for the customization category.
- **Typography:** Sora for display headings, Manrope for body copy, JetBrains Mono for technical labels — all served locally from `fonts/`.
- **Branding:** `images/logo.png` (cropped as a brand tile) and `images/background.jpg` (auth visual).
- **Photography:** `images/hero-car.jpg`, `images/detailing.jpg`, `images/mechanic.jpg` and `images/workshop.jpg` are sourced from [Unsplash](https://unsplash.com) under the Unsplash License and used as illustrative workshop imagery.

---

## Security notes

- Passwords are hashed with bcrypt (cost 12); JWTs are signed server-side and expire according to `JWT_EXPIRES_IN`.
- Staff roles are protected by a server-side invite code; only Admins can change roles or block accounts, and the last active Admin cannot be removed or demoted.
- Baseline headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are set; user-generated text is escaped before rendering.
- This is a complete portfolio/management application, not a hardened payment platform: there is no email verification, rate limiting or real payment gateway. Add those before handling production traffic.
- Never commit `backend/.env`; configure secrets in your hosting dashboard instead.

---

## Troubleshooting

- **`ENOENT: no such file or directory, open '…\package.json'`** — you are running `npm` in the wrong folder. Change to the repo root that directly contains `package.json` (`cd C:\smart-workshop` on this machine), then re-run the command. The GitHub repository already has `package.json` at its root; do not create an extra nested folder when extracting a ZIP.
- **`MONGO_URI is missing`** — create `backend/.env` from `backend/.env.example` and set `MONGO_URI` and `JWT_SECRET`.
- **`Could not connect to any servers in your MongoDB Atlas cluster`** — your current IP is not whitelisted. Add it under *Atlas → Network Access*, or use a local MongoDB instance. The same applies to your hosting provider's outbound IPs.
- **`ECONNREFUSED 127.0.0.1:27017`** — local MongoDB is not running. Start the MongoDB service, or switch `MONGO_URI` to Atlas.
- **`bad auth` / authentication failed** — check the Atlas database username/password in `MONGO_URI` (URL-encode special characters) and that the user has read/write access.
- **Port already in use (`EADDRINUSE`)** — change `PORT` in `backend/.env` (or in the host dashboard) and restart.
- **AI replies say "Smart local mode"** — `GEMINI_API_KEY` is empty or invalid; the assistant still works using local data-aware answers. Check the server log for the Google API error when a key is set.
- **Manager/Admin sign-up says staff registration is not configured** — set `STAFF_INVITE_CODE` in `backend/.env` (or host env vars) and restart the server.
- **Deployed app shows a Render "Application failed to respond" / health check fails** — open the service *Logs*; the usual causes are a missing `MONGO_URI` or an Atlas IP access list that does not allow Render.
- **404 after deploying to a static-only host** — this app needs a Node server for `/api`; deploy it as a web service, not as a static site.

---

## Credits

Built by **Omar Hani** for New Care Car Repair Shop. Fonts by Google Fonts (SIL OFL). Photography from Unsplash.
