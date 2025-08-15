# Train Booking (OTP Login, Mock Payment, PDF Ticket)

A minimal full-stack Express + EJS app:

- Email OTP login (passwordless)
- Search/select trains
- Passenger details
- Mock payment (demo only)
- PDF ticket with QR code

## Quick Start (Local)

```bash
# 1) Make sure Node.js 18+ is installed
npm install

# 2) Seed database with sample trains
npm run seed

# 3) Run (without SMTP it will log OTPs to the server console)
npm run dev
```

Open http://localhost:3000

## Email (OTP) Setup

- The app tries to use SMTP if `.env` is configured.
- If not configured, it falls back to a "console" transporter that simply logs the OTP in the server logs.

To use real email, copy `.env.example` to `.env` and set:
```
PORT=3000
SESSION_SECRET=some-secret
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="Train Booking Demo <noreply@yourdomain.com>"
```

## Deploy (Render/Railway)

### Render
1. Create a new Web Service, connect your repo.
2. Build Command: `npm install && npm run seed`
3. Start Command: `npm start`
4. Add Environment Variables from `.env.example` (at least `SESSION_SECRET`).

### Railway
1. Create a new project, deploy from repo.
2. Add Variables (`SESSION_SECRET`, SMTP vars if needed).
3. Set Start Command: `npm start`
4. Run `npm run seed` once in a shell to create/seed DB.

> The app uses SQLite on the server filesystem. For persistent data across deploys, mount a persistent volume (Render Disks / Railway Volumes) and set environment variable `DATABASE_FILE` to a mounted path, e.g. `/data/db.sqlite3`.

## Test Cards (Mock Payment)
No real processing. Any numbers accepted. It’s just for show.

## Project Structure

- `server.js` — main server
- `db.js` — SQLite helper (better-sqlite3)
- `seed.js` — seeds trains
- `routes/` — all route files
- `views/` — EJS templates
- `public/` — static assets

## License
MIT


## Deploy on Render
1. Push this repo to GitHub (without `node_modules`).
2. Create a **Web Service** on Render, connect the repo.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add environment variables from `.env.example` in the Render dashboard.
