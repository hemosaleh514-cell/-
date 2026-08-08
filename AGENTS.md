# Operation Card Generator — AGENTS.md

## Quick start
```sh
docker compose up -d                          # start PostgreSQL
cd backend && cp .env.example .env && npm i   # backend setup
npx prisma db push && npx tsx prisma/seed.ts  # sync schema + seed admin
npm run dev                                   # start backend on :5000

cd frontend && cp .env.example .env && npm i  # frontend setup
npm run dev                                   # start on :5173
```
Login at `http://localhost:5173/login` with `admin@example.com` / `Admin@123456`.

## Project structure
```
├── frontend/          React SPA (Vite, TS, Tailwind)
├── backend/           Express API (CommonJS TS, Prisma, Puppeteer)
├── docker-compose.yml PostgreSQL 16
├── reference/         Reference PDFs (Driver cart.pdf, Operation Card.pdf)
├── package.json       Root orchestrator (concurrently, scripts delegate)
└── AGENTS.md
```

## Commands (run from subdirectories)
| Where | Command | What |
|-------|---------|------|
| root | `npm run dev` | Starts both frontend+backend via concurrently |
| root | `npm run typecheck` | Runs `tsc --noEmit` in backend then frontend |
| root | `npm run build` | Builds backend then frontend |
| backend | `npm run dev` | `tsx watch src/server.ts` — **no compile step needed** |
| backend | `npm run build` | `tsc` — outputs to `dist/` |
| backend | `npm run test` | `vitest run` (30s timeout, node env) |
| backend | `npx prisma db push` | Push schema without migration |
| backend | `npx prisma migrate dev` | Interactive — fails in CI/scripted envs |
| backend | `npx prisma migrate deploy` | Apply migrations for prod |
| frontend | `npm run dev` | `vite` — proxies `/api` to `localhost:5000` |
| frontend | `npm run build` | `tsc -b && vite build` |
| frontend | `npm run typecheck` | `tsc --noEmit` |
| frontend | `npm run lint` | ESLint on `--ext ts,tsx` |

## Database
- Single `Card` table with **nullable columns** for both card types (discriminated by `CardType` enum).
- When adding a field to one card type, all other fields remain null.
- `publicId` is a UUID set once at creation — never changes.
- Seed creates one OPERATION + one DRIVER sample card if they don't exist.
- Use `prisma db push` for dev; only `prisma migrate deploy` in prod.

## Card types (OPERATION vs DRIVER)
- Both stored in same table. Frontend `CardResponse` is a discriminated union (`{ type, ... }`).
- Zod validation schemas in `backend/src/schemas/card.schema.ts` are separate per type.
- Middleware `validateCardType` picks the right schema before `POST`/`PUT`.
- Two Prisma enum values: `OPERATION`, `DRIVER` — matches frontend `CardType` enum.

## Rendering pipeline
- **Screen**: `CardRenderer` → dispatches to `OperationCardContent` / `DriverCardContent` / `DriverCardBackContent` based on `type` and optional `showBack` prop.
- **PDF backend**: `generateCardPdf()` → `getCardHtml()` (template.ts) → Puppeteer renders A4 landscape HTML to PDF buffer. All CSS is **inline in the template string** (no external styles).
- Back side PDF: `GET /:id/pdf-back` (driver-only, returns 404 for operation).

## Key conventions
- **RTL Arabic** — `<html dir="rtl" lang="ar">`. Forms, labels, and error messages are in Arabic.
- **Maroon** is `#800020` (Tailwind: `bg-maroon`, `text-maroon`). Used in UI buttons/accents.
- **Driver card colors**: green header `#003626` gradient, gold accent `#C9A84C`, maroon footer `#963D49`.
- **Operation card header**: green `#003626` gradient with gold MOT logo circle.
- **JWT in HttpOnly cookie** — not localStorage. AuthContext checks `GET /api/auth/me`.
- **Bilingual fields** — every data row has English + Arabic label and value. `CardRow` component renders 4 columns.
- **QR code** — `qrcode.react` SVG on screen; `qrcode` (Node) → base64 PNG data URL for PDF.
- **Puppeteer** requires Chromium. On headless servers use `--no-sandbox` arg (already set). Install with `npx puppeteer browsers install chrome`.

## Forms
- `OperationCardForm` — 5 steps: Org → Card Info → Vehicle → License → Review.
- `DriverCardForm` — 5 steps: Driver → Personal → Validity → Owner → Review.
- Uses `react-hook-form` + per-step `trigger()` validation. No form-level validation library beyond Zod backend schemas.
- `Select` components use native `<select>` elements, not custom dropdowns.

## API proxy
In dev, Vite proxies `/api/*` to `localhost:5000`. No CORS issues locally. In production, set `CLIENT_URL` in backend `.env`.

## PDF generation
- `GET /:id/pdf` returns A4 landscape PDF.
- `GET /:id/pdf-back` returns back side PDF (driver only).
- Card dimensions: 159mm × 100mm positioned on A4 page with 10mm margins.

## Tests
- Backend only. Vitest with 30s timeout, node environment.
- No frontend tests. Run `npm run test` in `backend/`.

## Reference files
- Reference PDFs in `reference/` folder: `Driver cart.pdf`, `Operation Card.pdf`.
