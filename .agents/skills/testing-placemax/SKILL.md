---
name: testing-placemax
description: How to run and end-to-end test the PlaceMax MERN placement platform locally (client on 5173, server on 5000), including getting past signup/OTP auth and reaching the DSA coding page.
---

# Testing PlaceMax locally

## Start the stack
- Client: `cd client && npm install --legacy-peer-deps` (FullCalendar v6/v7 peer conflict makes a plain
  `npm install` fail), then `npm run dev` → http://localhost:5173.
  If vite refuses to start, npm may have omitted native optional deps for `rolldown`/`oxlint`; install the
  platform-specific native packages that match the installed versions.
- Server: `cd server && npm install`, then **`node server.js`** (NOT `npm run dev` — the local `nodemon`
  binary may not be executable and fails with `nodemon: Permission denied`). Serves http://localhost:5000/api.
- `server/.env` is committed-in-place locally and points `MONGO_URI` at a **MongoDB Atlas** cluster; no local
  mongod needed. There is no `client/.env`; `VITE_API_URL` falls back to `http://localhost:5000/api`.

## Getting an authenticated student session (no email access needed)
- With `NODE_ENV != production`, `POST /api/auth/register` returns the OTP in the response
  (`devOtp`, see `server/controllers/auth.controller.js`).
- In the UI: `/register` → fill Full Name / College Email / College / Password (min 8) → "Create Account".
  You are redirected to `/verify-otp`, which shows an amber "🔧 Dev Mode OTP: NNNNNN" banner and
  **auto-fills all 6 boxes** from router state, so just click "Verify OTP" → `/student/dashboard`.
- Emails are never actually sent locally; resend-OTP is a no-op TODO server-side.
- Shell shortcut for tokens: `POST /api/auth/register`, then `POST /api/auth/verify-otp` with
  `{userId, otp}` returns a JWT usable as `Authorization: Bearer <token>`.

## Reaching the DSA coding UI / ProblemCard
- Sidebar "Coding" → `/student/coding` → "DSA Sheet" tab → click a topic header (e.g. `Arrays`) or
  "Expand All" to reveal `ProblemCard` rows.
- ProblemCard action buttons render conditionally on the problem's `leetcodeUrl` / `youtubeUrl` /
  `articleUrl` / `hints`, so the collection must be seeded. Data comes from `/api/dsa/*`
  (`DSAProblem` model), NOT `/api/coding/problems` (a separate, likely-empty `CodingProblem` collection).
  Seed with `node server/scripts/seedDSA.js` (idempotent upsert on `number`) — it sets youtubeUrl/articleUrl.

## Gotchas
- Because `App.jsx → CodingPage → ProblemCard` is a *static* import chain, any bad import in coding
  components white-screens **every** route including `/`. When debugging a blank page, check the console
  for `does not provide an export named '...'` before anything else, and verify lucide-react icon names
  against the installed version.
- `npm run build --prefix client` catches these as `[MISSING_EXPORT]`, so it's a cheap pre-check.
  `npm run lint --prefix client` exits 0 with many pre-existing `no-unused-vars` warnings — only treat
  new *errors* as regressions.

## Devin Secrets Needed
- None; `server/.env` in the repo checkout already contains MONGO_URI/JWT_SECRET and third-party keys.
