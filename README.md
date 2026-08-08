# Operation Card Generator - كروت التشغيل

A full-stack web application for creating and managing Operation Cards for road freight transport. Built for a single administrator with Arabic RTL interface, QR code generation, PDF download, and public card sharing.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT stored in HttpOnly cookies
- **PDF Generation**: Puppeteer
- **QR Code**: qrcode (backend) + qrcode.react (frontend)

## Project Structure

```
├── frontend/           # React SPA (Vite)
│   ├── src/
│   │   ├── api/        # Axios API layer
│   │   ├── components/ # UI, layout, cards, auth components
│   │   ├── contexts/   # Auth context
│   │   ├── pages/      # Route pages
│   │   ├── schemas/    # Zod validation schemas
│   │   ├── routes/     # React Router config
│   │   └── utils/      # Formatting helpers
│   └── ...
├── backend/            # Express API
│   ├── src/
│   │   ├── controllers/ # Request/response handlers
│   │   ├── services/    # Business logic
│   │   ├── repositories/ # Prisma queries
│   │   ├── middlewares/  # Auth, validation, error handling
│   │   ├── schemas/     # Zod validation schemas
│   │   ├── pdf/         # PDF HTML template
│   │   ├── qr/          # QR code generation
│   │   └── routes/      # Express routes
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   └── tests/
├── docker-compose.yml  # PostgreSQL container
└── .env.example
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| State | TanStack React Query |
| Forms | React Hook Form + Zod |
| Routing | React Router v6 |
| Backend | Express 4, TypeScript |
| ORM | Prisma 5 |
| Database | PostgreSQL 16 |
| Auth | JWT (HttpOnly cookies), bcryptjs |
| PDF | Puppeteer |
| QR | qrcode, qrcode.react |
| Security | Helmet, CORS, rate limiting |

## Requirements

- Node.js >= 18
- PostgreSQL 16 (or Docker)
- npm >= 9
- For PDF generation: Puppeteer requires Chromium (installed automatically)

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/operation_cards` |
| `JWT_SECRET` | Secret key for JWT signing | (change this in production) |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `PORT` | Backend server port | `5000` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `PUBLIC_FRONTEND_URL` | Public frontend URL for QR | `http://localhost:5173` |
| `NODE_ENV` | Environment | `development` |
| `ADMIN_EMAIL` | Admin email for seeding | `admin@example.com` |
| `ADMIN_PASSWORD` | Admin password for seeding | `Admin@123456` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api` |

## Quick Start

### 1. Start PostgreSQL

Using Docker:
```bash
docker compose up -d
```

Or use a local PostgreSQL instance.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 4. Access the Application

- Admin Dashboard: `http://localhost:5173/login`
- Login with seeded admin credentials
- Default: `admin@example.com` / `Admin@123456`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend |
| `npm run dev:backend` | Start backend only |
| `npm run dev:frontend` | Start frontend only |
| `npm run build` | Build both projects |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed admin user |
| `npm run db:studio` | Open Prisma Studio |
| `npm run typecheck` | TypeScript check both projects |
| `npm run test` | Run backend tests |

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Login with email + password |
| GET | `/api/auth/me` | Yes | Get current admin info |
| POST | `/api/auth/logout` | Yes | Logout (clear cookie) |

### Cards (Admin)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/cards` | Yes | List cards (pagination, search, filter) |
| GET | `/api/cards/:id` | Yes | Get card by internal ID |
| POST | `/api/cards` | Yes | Create new card |
| PUT | `/api/cards/:id` | Yes | Update card |
| DELETE | `/api/cards/:id` | Yes | Delete card |
| PATCH | `/api/cards/:id/public-access` | Yes | Toggle public access |
| GET | `/api/cards/:id/pdf` | Yes | Download card as PDF |
| GET | `/api/cards/:id/qr` | Yes | Get QR data URL |

### Public

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/public/cards/:publicId` | No | Get public card data |

### Query Parameters for List

- `page` (number, default: 1)
- `limit` (number, default: 10, max: 100)
- `search` (string, searches name, ID, card number, license, plate)
- `publicAccess` (boolean filter)

## How Authentication Works

1. Admin logs in with email + password via `POST /api/auth/login`
2. Server validates credentials, creates JWT, sets HttpOnly cookie
3. All subsequent authenticated requests include the cookie automatically
4. `requireAuth` middleware verifies JWT on protected routes
5. Logout clears the cookie

JWT is stored in an HttpOnly cookie (not localStorage) for XSS protection.

## How QR Codes Work

- Each card gets a unique `publicId` (UUID v4) at creation
- QR code encodes: `{PUBLIC_FRONTEND_URL}/card/{publicId}`
- QR code does NOT contain card data - only the URL
- If card info is updated, QR remains valid (same URL, fresh data)
- If public access is disabled, QR still works but shows "unavailable"

## How Public Access Works

- Each card has a `publicAccess` boolean field
- When enabled: anyone with the public URL can view the card
- When disabled: public URL shows "البطاقة غير متاحة حالياً"
- Toggling does not affect QR or publicId
- Card remains editable/downloadable regardless of public access state
- Public API returns only safe display fields

## How PDF Generation Works

1. Admin clicks "تحميل PDF" on card detail page
2. Frontend opens `GET /api/cards/:id/pdf` in new tab
3. Backend generates HTML from the card data + QR code
4. Puppeteer renders the HTML to PDF (A4 landscape)
5. PDF is returned as `application/pdf` response

## Database Models

### Admin
- `id` (UUID, primary key)
- `email` (unique)
- `passwordHash` (bcrypt hashed)
- `createdAt`, `updatedAt`

### Card
- `id` (UUID, primary key)
- `publicId` (UUID, unique, used in URLs)
- `organizationId`, `organizationName`
- `cardNumber`, `cardIssueDate`, `cardExpiryDate`
- `vehicleMaker`, `vehicleModel`, `plateNumber`, `vehicleColor`, `vehicleModelYear`
- `licenseNumber`, `licenseCity`, `licenseIssueDate`, `licenseExpiryDate`
- `publicAccess` (boolean)
- `createdAt`, `updatedAt`

## Business Rules

1. `publicId` never changes after card creation
2. Editing card information does not change `publicId`
3. Disabling public access does not delete the card
4. Re-enabling public access makes the existing public URL work again
5. QR code always points to the same `publicId` URL
6. Deleting a card removes it permanently
7. Public users cannot edit, delete, or access admin features
8. Only authenticated admin can manage cards

## Deployment Notes

### Frontend (Vercel / static host)
- Build: `npm run build` in `frontend/`
- Set `VITE_API_URL` environment variable
- Deploy `frontend/dist/`

### Backend (Render / Node host)
- Build: `npm run build` in `backend/`
- Start: `node dist/server.js`
- Set all environment variables
- Ensure Puppeteer dependencies are available (Chromium)
- For Render: use `build` command `npm install && npx prisma generate && npm run build`

### Database (Neon / managed PostgreSQL)
- Set `DATABASE_URL` to your connection string
- Run `npx prisma migrate deploy` to apply migrations
- Run `npx tsx prisma/seed.ts` to create admin

### Important
- Change `JWT_SECRET` to a strong random value in production
- Use HTTPS in production
- Set `NODE_ENV=production`
- `secure: true` will be used for cookies
- Puppeteer may need additional system dependencies on some hosts

## Remaining Client Assets Still Needed

- **Logo image**: Replace the placeholder in CardPreview component (`الشعار / Logo` area) with the client's actual logo
- **Reference design refinement**: Once exact measurements, fonts, and spacing are provided

## Troubleshooting

### Puppeteer issues
- Ensure Chromium can be installed: `npx puppeteer browsers install chrome`
- For Docker: use `node:18-slim` with additional deps
- For Render: Puppeteer works out of the box

### Database connection
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Run `npx prisma db push` to sync schema

### CORS issues
- Ensure `CLIENT_URL` in backend `.env` matches the frontend URL
- For production, set to your actual frontend domain

### Arabic characters display
- Ensure database encoding is UTF-8
- Frontend HTML uses `<html lang="ar" dir="rtl">`
