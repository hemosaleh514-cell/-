# Deployment Guide — Operation Card Generator

Deploy the **frontend** (React + Vite) to **Vercel** and the **backend** (Express + Prisma + Puppeteer) to **Railway**, with a managed PostgreSQL database on Railway.

```
Browser
  │  https://<frontend>.vercel.app
  ▼
Vercel (React SPA)                Railway (Express API)
  │  /api/* proxied (same-origin)   │  /api/auth, /api/cards, /api/public
  └───────────────────────────────►  │
                                     ▼
                                Railway PostgreSQL
```

The Vercel `/api` proxy is **required**: the auth cookie is set with `SameSite=Strict`
in production, so the browser can only send it to the same origin. Proxying `/api`
through Vercel keeps the cookie working without weakening its security.

---

## Prepared files (already in the repo)

| File | Purpose |
|------|---------|
| `backend/Dockerfile` | Multi-stage Node 22 image: Chromium libs + **Arabic fonts** (Noto) for RTL card PDFs, `prisma generate`, then `migrate deploy → seed → start` on boot |
| `backend/railway.toml` | Uses the Dockerfile + healthcheck at `/api/health` |
| `backend/.dockerignore` | Keeps `node_modules` / `.env` out of the image build |
| `backend/src/routes/index.ts` | `GET /api/health` endpoint for Railway |
| `frontend/vercel.json` | Rewrites `/api/*` → Railway backend + SPA fallback to `index.html` (for `/card/:publicId` deep links) |
| `.gitignore` | Added `.vercel/` |

> The Dockerfile was validated end-to-end locally: build, `prisma migrate deploy`,
> seed, server boot, login (HttpOnly cookie), cards API, **PDF generation (Puppeteer +
> Arabic fonts)**, and QR endpoint all work inside the container.

---

## Prerequisites

- The repo pushed to **GitHub** (there is currently **no remote configured**):
  ```sh
  git remote add origin https://github.com/<you>/operation-card-generator.git
  git add -A && git commit -m "chore: add deployment configs"
  git push -u origin main
  ```
- Accounts on [railway.app](https://railway.app) and [vercel.com](https://vercel.com).

---

## Step 1 — Railway: database + backend

1. **railway.app → New Project → Deploy from GitHub repo** → connect the repo.
2. **Add PostgreSQL**: `New` → *Database* → *PostgreSQL* → Add.
   - It auto-injects `DATABASE_URL` into the project.
   - Initial migrations run on the backend's first boot (see `Dockerfile` CMD).
3. **Create the backend service**: `New` → **Empty Service** → set **Source** to your
   GitHub repo → **Settings → Root Directory = `backend`**.
   - Railway auto-detects `railway.toml` + `Dockerfile`. Do **not** use Nixpacks
     (it cannot run Puppeteer/Chromium reliably).
4. **Variables** tab of the backend service:

   | Variable | Value |
   |----------|-------|
   | `NODE_ENV` | `production` |
   | `JWT_SECRET` | long random string — `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `JWT_EXPIRES_IN` | `7d` |
   | `ADMIN_EMAIL` | admin login email (used by seed) |
   | `ADMIN_PASSWORD` | admin login password (used by seed) |
   | `CLIENT_URL` | `https://<frontend>.vercel.app` (fill after Step 2) |
   | `PUBLIC_FRONTEND_URL` | `https://<frontend>.vercel.app` (fill after Step 2 — **this is what QR codes encode**) |

   `PORT` and `DATABASE_URL` are injected automatically.
5. **Deploy** → watch the deploy logs: `prisma migrate deploy`, seed output
   (`Admin created: ...`), then `Server running on port X`.
6. **Settings → Networking → Generate Domain** → copy the URL, e.g.
   `https://yourapp.up.railway.app`. Keep it for Step 2 and 3.

## Step 2 — Vercel: frontend

1. **vercel.com → Add New Project** → import the same GitHub repo.
2. **Root Directory = `frontend`** (Vercel auto-detects Vite; framework preset:
   Vite, build `npm run build`, output `dist`).
3. **Environment Variables** (Production): `VITE_API_URL = /api`
   (relative URL — requests go through the Vercel proxy).
4. **Edit `frontend/vercel.json`** — replace `YOUR-BACKEND.up.railway.app` with the
   real Railway URL from Step 1, then commit & push (triggers the deploy):
   ```json
   {
     "rewrites": [
       { "source": "/api/:path*", "destination": "https://yourapp.up.railway.app/api/:path*" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
5. **Deploy** → copy the frontend URL, e.g. `https://yourapp.vercel.app`.

## Step 3 — Wire together & verify

1. In **Railway → backend → Variables**: set `CLIENT_URL` and `PUBLIC_FRONTEND_URL`
   to `https://yourapp.vercel.app`, then **Redeploy** (so the QR codes use the real URL).
2. Verification checklist:
   - `https://yourapp.vercel.app/api/health` → `{"success":true,"status":"ok"}`
   - Login at `https://yourapp.vercel.app/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
   - Create a card → download **PDF** (confirms Chromium + Arabic fonts work).
   - Scan the card's **QR code** → opens `https://yourapp.vercel.app/card/<publicId>`.
   - Deep-link refresh: open `/card/<publicId>` directly → SPA fallback serves the app.

---

## Local Docker validation (optional)

```sh
cd backend
docker build -t operation-card-backend:test .
docker run --rm -p 5000:5000 -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/operation_cards" \
  -e JWT_SECRET=dev-secret -e NODE_ENV=production -e CLIENT_URL=http://localhost:5173 \
  -e PUBLIC_FRONTEND_URL=http://localhost:5173 -e ADMIN_EMAIL=admin@example.com -e ADMIN_PASSWORD=Admin@123456 \
  operation-card-backend:test
# then: curl http://localhost:5000/api/health
```

---

## Updating the app later

- **Backend**: push to GitHub → Railway redeploys automatically; `migrate deploy`
  applies new migrations on boot (never run `prisma migrate dev` in production).
- **Frontend**: push to GitHub → Vercel redeploys automatically.
- Both `migrate deploy` and the seed are idempotent, so restarts are safe.

## Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| Login succeeds but every request returns 401 | Cookie was blocked — check `CLIENT_URL` matches the exact frontend origin and that `/api` goes through the Vercel proxy (cross-origin `SameSite=Strict` cookies are rejected) |
| Login says "محاولات تسجيل دخول كثيرة" | Rate limit: max 10 attempts / 15 min per IP — wait and retry |
| PDFs render but Arabic shows as boxes | Arabic fonts missing — the Dockerfile installs `fonts-noto-core`; make sure Railway is using the Dockerfile (root directory `backend`) |
| `Error: Failed to launch the browser process` | Chromium missing — rebuild without `PUPPETEER_SKIP_DOWNLOAD`; verify deploy logs show `chrome@...` downloaded |
| Deploy builds fine but health check fails | Check logs for `Server running on port X`; Railway injects `PORT` automatically, the app listens on it |
| QR code opens an old local URL | `PUBLIC_FRONTEND_URL` not updated/redeployed on Railway |
