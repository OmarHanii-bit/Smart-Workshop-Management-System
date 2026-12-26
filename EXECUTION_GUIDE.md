# New Care — Smart Workshop: Execution Guide

This guide explains how to run **New Care — Smart Workshop** in the VS Code terminal, seed the demo database, open the current public preview, and publish a permanent deployment.

**Quick facts**

| Item | Value |
|---|---|
| Project root on this machine | `C:\smart-workshop` — the folder that directly contains `package.json` |
| GitHub repository | <https://github.com/OmarHanii-bit/Smart-Workshop-Management-System> |
| Local app URL | <http://localhost:4000> (or your configured `PORT`) |
| Health check | `/api/health` |
| Current temporary public preview | <https://red-awards-receptor-compliant.trycloudflare.com> |
| Related docs | [README.md](README.md) · [render.yaml](render.yaml) · [backend/.env.example](backend/.env.example) |

> The preview URL above is a temporary Cloudflare quick tunnel for the current session. It is not a permanent deployment and changes whenever the tunnel restarts. See [Public preview](#5-public-preview-temporary) for details.

---

## 1. Prerequisites

| Requirement | Notes |
|---|---|
| **Node.js 20+** with npm | Node 22 is recommended and pinned in `.node-version`. Check with `node -v` and `npm -v`. |
| **MongoDB** | Either a local MongoDB server (for example `mongodb://127.0.0.1:27017/smart_workshop`) or a MongoDB Atlas cluster. |
| **VS Code** | Any recent version with an integrated PowerShell terminal on Windows. |
| **Cloudflare Tunnel** (optional) | `cloudflared`, only needed if you want a temporary public `https://…trycloudflare.com` link from your machine. |

All npm commands below must run from the **repository root**, the folder that directly contains `package.json`. The GitHub repository already has `package.json` at its root, so do not add an extra nested `smart-workshop` folder when downloading or extracting it.

---

## 2. Step-by-step run in the VS Code terminal

### Step 1 — Open the correct folder

1. In VS Code choose **File → Open Folder…**.
2. Select `C:\smart-workshop` (or whichever folder directly contains `package.json` after cloning).
3. Open the integrated terminal with **Terminal → New Terminal**.
4. Confirm the location:

```powershell
Get-Location
Test-Path .\package.json
```

`Test-Path` must return `True`. If it returns `False`, you are in a parent or child folder — `cd` into the folder that contains `package.json` before continuing.

### Step 2 — Install dependencies

```powershell
node -v
npm -v
npm install
```

This installs the packages in `package.json` (`express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `dotenv`, and `nodemon` for development).

### Step 3 — Prepare `backend/.env`

Create the env file only if it does not already exist:

```powershell
if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

Edit `backend/.env`:

| Variable | Required | What to set |
|---|---|---|
| `PORT` | No | HTTP port; default `4000`. |
| `MONGO_URI` | **Yes** | Local MongoDB `mongodb://127.0.0.1:27017/smart_workshop` or your Atlas connection string `mongodb+srv://<user>:<password>@<cluster>/smart_workshop?retryWrites=true&w=majority`. |
| `JWT_SECRET` | **Yes** | A long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `JWT_EXPIRES_IN` | No | Session token lifetime, for example `1d`. |
| `STAFF_INVITE_CODE` | Recommended | Required when a Manager or Admin self-registers from the Sign up dialog. Change the example value. |
| `GEMINI_API_KEY` | No | Leave empty to use the built-in local assistant engine. Set a Google Gemini API key to enable live Gemini replies. |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash`. |
| `GEMINI_API_BASE_URL` | No | Only change for a compatible proxy or gateway; default is `https://generativelanguage.googleapis.com`. |

> **Never commit `backend/.env`.** It is git-ignored along with `backend/.env.*`; only `backend/.env.example` is tracked.

#### MongoDB Atlas network access

If `MONGO_URI` points to MongoDB Atlas, open your cluster in Atlas → **Network Access** → **IP Access List** and add your current public IP (or `0.0.0.0/0` for a short-lived demo). Also confirm the database user in `MONGO_URI` has read/write access. If your public IP changes, add the new IP or Atlas will refuse the connection.

### Step 4 — Seed the demo data

```powershell
npm run seed
```

The seed is idempotent and safe to re-run. Expected final line:

```text
Services: 15 | Completed history: 14 | Upcoming: 5
```

It creates:

- 8 accounts: 1 Admin, 1 Manager, 2 Mechanics, 4 Customers
- 15 services across 6 categories (including 6 Customization services)
- 19 bookings/payments: 14 completed, 3 confirmed, 2 pending
- 13 reviews and 9 notifications

### Step 5 — Start the server

```powershell
npm start        # production-style start
npm run dev      # auto-reload with nodemon
```

Expected log lines:

```text
MongoDB connected
New Care Smart Workshop running at http://localhost:4000
```

Open **http://localhost:4000** in a browser. Do not open `index.html` directly — the SPA needs the Express server for `/api` and static assets.

### Step 6 — Smoke-check the server

From a second terminal:

```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

Expected response:

```text
status             message                       geminiConfigured
------             -------                       ----------------
ok                 Smart Workshop API is running False
```

Optional syntax check:

```powershell
npm run check
```

---

## 3. Demo accounts

The sign-in dialog includes **Demo access** buttons that fill these credentials automatically.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@smartworkshop.test` | `Admin123!` |
| Manager | `manager@smartworkshop.test` | `Manager123!` |
| Mechanic | `mechanic@smartworkshop.test` | `Mechanic123!` |
| Customer | `customer@smartworkshop.test` | `Customer123!` |

Additional seeded accounts: `youssef@smartworkshop.test` (Mechanic) and `salma@smartworkshop.test`, `ahmed@smartworkshop.test`, `laila@smartworkshop.test` (Customers) — all use `Customer123!`.

- **Customer** and **Mechanic** can self-register from the Sign up dialog.
- **Manager** and **Admin** self-registration requires the `STAFF_INVITE_CODE` configured in `backend/.env`.

---

## 4. Available npm scripts

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies from `package.json`. |
| `npm run seed` | Seed or refresh demo accounts, services, bookings, payments, reviews and notifications. |
| `npm start` | Start the Express server with `node backend/server.js`. |
| `npm run dev` | Start the server with `nodemon` auto-reload. |
| `npm run check` | Syntax-check `app.js`, `backend/server.js` and `backend/seed.js`. |

---

## 5. Public preview (temporary)

**Current temporary link:** <https://red-awards-receptor-compliant.trycloudflare.com>

The link was verified against `/`, `/app.js`, `/api/health`, `/api/auth/login`, `/api/services` and `/api/recommendations`. It forwards to a detached local Express server on port `4100` backed by a temporary local MongoDB database, and it stays up while the PC, Node server, MongoDB and `cloudflared` process remain running. It is **not** a cloud deployment: if the PC sleeps or restarts, the tunnel stops; starting a new quick tunnel produces a new random URL.

To check the preview (or your own local server on port 4000):

```powershell
Invoke-RestMethod https://red-awards-receptor-compliant.trycloudflare.com/api/health
```

### Start your own temporary public link

Run these in two separate terminals from the repository root, with your normal local server running on port 4000:

```powershell
# Terminal 1 — local app
npm start

# Terminal 2 — public tunnel
cloudflared tunnel --no-autoupdate --protocol http2 --url http://localhost:4000
```

Cloudflare prints a `https://<random>.trycloudflare.com` URL in Terminal 2. Share that URL while both processes are running. On this PC, `cloudflared` is installed at:

```text
C:\Program Files (x86)\cloudflared\cloudflared.exe
```

If it is not installed on another machine, install it with `winget install --id Cloudflare.cloudflared` (or from the Cloudflare downloads page), then reopen the terminal.

> Quick tunnels have no uptime guarantee and are intended for demos and testing. Use Render or Railway for a permanent link.

---

## 6. Permanent deployment

The repository is ready to deploy as a single Node web service. Express serves the SPA, CSS, JS, images, fonts and `/api` from the same origin.

### Option A — Render Blueprint (recommended for a permanent URL)

**Deploy link:** <https://render.com/deploy?repo=https://github.com/OmarHanii-bit/Smart-Workshop-Management-System>

1. Sign in to Render and connect GitHub if prompted.
2. Render reads [`render.yaml`](render.yaml) and asks for the variables marked `sync: false`:
   - `MONGO_URI` — your MongoDB Atlas connection string, for example with database name `smart_workshop`.
   - `STAFF_INVITE_CODE` — your staff sign-up code.
   - `GEMINI_API_KEY` — optional; leave empty to use the local assistant engine.
3. Render generates `JWT_SECRET` automatically and presets `NODE_ENV=production`, `JWT_EXPIRES_IN=1d`, `GEMINI_MODEL=gemini-2.5-flash`; `.node-version` pins Node 22.
4. In MongoDB Atlas → **Network Access**, allow Render. Free Render services use dynamic outbound IPs, so add `0.0.0.0/0` for a demo (or Render's static outbound IPs on a paid instance).
5. Render runs `npm ci --omit=dev` and `npm start`, then checks `GET /api/health`.
6. Seed the production database once:
   - **Render Shell:** open the service → **Shell** → run `npm run seed`, **or**
   - **From this PC against Atlas** (Atlas must allow your IP too):

     ```powershell
     $env:MONGO_URI='mongodb+srv://<user>:<password>@<cluster>/smart_workshop?retryWrites=true&w=majority'
     npm run seed
     Remove-Item Env:MONGO_URI
     ```

7. Open the `https://<service>.onrender.com` URL shown in Render.

> Render's free plan sleeps after idle periods; the first request after a pause can take up to a minute to wake. Remove or change demo passwords and `STAFF_INVITE_CODE` before real use.

### Option B — Railway (app + MongoDB in one project)

1. Create a Railway project → **Deploy from GitHub repo** → select `OmarHanii-bit/Smart-Workshop-Management-System`.
2. Add **+ New → Database → MongoDB** to the same project.
3. On the web service → **Variables**, add:
   - `MONGO_URI` = `${{ MongoDB.MONGO_URL }}` (or paste the MongoDB service connection URL)
   - `JWT_SECRET` = a long random string
   - `STAFF_INVITE_CODE` = your staff code
   - `GEMINI_API_KEY` = optional
4. On the web service → **Settings → Networking → Generate Domain**.
5. In the service shell (or from this PC using the Railway `MONGO_URI`), run `npm run seed` once.
6. Open the generated `https://<name>.up.railway.app` URL.

### Option C — Any other Node host (Fly.io, VPS, etc.)

- **Build command:** `npm ci --omit=dev`
- **Start command:** `npm start` (also declared in `Procfile`)
- **Health check path:** `/api/health`
- **Port:** read from `PORT` (the server default is `4000`; hosts usually inject their own)
- **Required env vars:** `MONGO_URI`, `JWT_SECRET`; recommended `STAFF_INVITE_CODE`; optional `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_API_BASE_URL`, `JWT_EXPIRES_IN`
- **Seed once after the first deploy:** `npm run seed` with the production `MONGO_URI`
- Do not upload or commit `backend/.env`; configure secrets in the hosting dashboard.

### Deployment checklist

- [ ] Atlas IP access list allows the host (or `0.0.0.0/0` for a demo)
- [ ] `MONGO_URI`, `JWT_SECRET`, `STAFF_INVITE_CODE` set on the host
- [ ] `GEMINI_API_KEY` set if live Gemini replies are wanted
- [ ] `npm run seed` run once against the production database
- [ ] `GET /api/health` returns `{"status":"ok",...}`
- [ ] Demo passwords changed or demo accounts removed; `STAFF_INVITE_CODE` changed from the example
- [ ] `backend/.env` not committed

---

## 7. Current environment status (this PC)

| Item | Status |
|---|---|
| Project root | `C:\smart-workshop` now directly contains `package.json`, `backend`, `app.js`, `.git`, and the other project files. The old nested `smart-workshop` folder was removed. |
| `backend/.env` | Present and git-ignored. It was not overwritten; it still points to MongoDB Atlas. |
| MongoDB Atlas from this PC | **Blocked** until this network's public IP is added in Atlas → Network Access. Local `npm run seed` and `npm start` will report an Atlas connection error until then. |
| Local preview runtime | Uses a temporary local MongoDB on `127.0.0.1:27017` (database `newcare_e2e`) and a detached API server on port `4100`, so the public preview works even while Atlas blocks this IP. |
| `GEMINI_API_KEY` | Empty — the assistant runs in local fallback mode (`geminiConfigured: false`). |
| Permanent hosting credentials | None configured on this PC (no Render, Railway, Vercel, or Netlify tokens; Google Cloud billing is disabled). Use the Render link above, add a Railway/Render token, or provide one to automate the deploy. |

If you want local `npm start` to work immediately without Atlas:

1. Install and start MongoDB Community Server locally (or run a local `mongod` with a data folder you control).
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/smart_workshop` in `backend/.env`.
3. Run `npm run seed` and then `npm start`.

---

## 8. Verification performed

The app was validated against a freshly seeded database:

- API end-to-end suite: **373 passed, 0 failed** (auth, roles, services, bookings, payments, reviews, notifications, team administration, account deletion, recommendations and AI fallback)
- Mock-Gemini integration suite: **36 passed, 0 failed**
- Chromium browser UI suite: **136 passed, 0 failed** at desktop, tablet and mobile sizes, with 0 page errors and 0 failed network requests
- Public preview smoke test: `/`, `/app.js`, `/api/health`, customer login, services (15, including 6 Customization) and 3 recommendations returned successfully

The real Google Gemini path depends on `GEMINI_API_KEY` and was validated with a local mock gateway, not with a live Google key.

---

## 9. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `ENOENT: no such file or directory, open '...\package.json'` | `npm` is running in the wrong folder. `cd C:\smart-workshop` (the folder directly containing `package.json`) and re-run. |
| `Could not connect to any servers in your MongoDB Atlas cluster` | Your current public IP is not whitelisted. Add it in Atlas → Network Access, or switch `MONGO_URI` to a local MongoDB. |
| `ECONNREFUSED 127.0.0.1:27017` | Local MongoDB is not running. Start the MongoDB service or point `MONGO_URI` to Atlas. |
| `bad auth` / authentication failed | Check the Atlas username/password in `MONGO_URI`; URL-encode special characters and confirm the user has read/write access. |
| `EADDRINUSE` / port already in use | Change `PORT` in `backend/.env` (or set a different `PORT` in the host dashboard) and restart. On this PC, port `4100` is used by the detached preview server. |
| `MONGO_URI is missing` | `backend/.env` is missing or incomplete. Create it from `backend/.env.example` and set `MONGO_URI` and `JWT_SECRET`. |
| AI replies say **Smart local mode** | `GEMINI_API_KEY` is empty or invalid. The fallback assistant still answers; set a valid key and restart to use Gemini. |
| Manager/Admin sign-up says staff registration is not configured | Set `STAFF_INVITE_CODE` in `backend/.env` (or host variables) and restart. |
| Public `trycloudflare.com` link times out | The quick tunnel can have brief DNS/network hiccups. Retry after a few seconds, confirm `http://127.0.0.1:4100/api/health` responds locally, and check that the `cloudflared` process is running. |
| Render "Application failed to respond" or failed health check | Open the service logs. The usual causes are a missing `MONGO_URI` or Atlas Network Access not allowing Render. |
| 404 after deploying to a static host | This app needs a Node server for `/api`; deploy it as a web service, not a static site. |
| "The last active administrator account cannot be deleted" | Built-in protection: promote or activate another Admin before deleting the current one. |

---

## 10. Quick API check examples

Health check:

```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

Customer login and recommendations:

```powershell
$body = @{ email = 'customer@smartworkshop.test'; password = 'Customer123!' } | ConvertTo-Json
$login = Invoke-RestMethod -Uri http://localhost:4000/api/auth/login -Method Post -ContentType 'application/json' -Body $body
$headers = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri http://localhost:4000/api/recommendations -Headers $headers
```

Replace `http://localhost:4000` with the public preview URL or your Render/Railway URL to test a deployment.
