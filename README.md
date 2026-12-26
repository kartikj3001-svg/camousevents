# CampusEvents

A premium college event management platform — React, TypeScript, Vite, Tailwind CSS on the frontend; Node.js, Express, PostgreSQL on the backend.

---

## Project structure

```
CampusEvents/
├── frontend/          # React + Vite app (Phase 1 — complete)
├── backend/           # Node.js + Express API (Phase 2 — pending approval)
└── database/
    ├── schema.sql     # Full PostgreSQL schema
    ├── seed.sql       # Sample data
    └── migrations/    # Versioned migration files
```

---

## Phase 1 — Frontend

### Prerequisites
- Node.js 18+ and npm 9+

### Run locally

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Demo accounts (frontend only — no backend needed)

| Role    | Email                           | Password      |
|---------|---------------------------------|---------------|
| Student | arjun.sharma@university.edu     | any text      |
| Admin   | priya.nair@university.edu       | any text      |

### Pages
| Route            | Description                                 |
|------------------|---------------------------------------------|
| `/`              | Home — featured events, categories, stats   |
| `/explore`       | Search, filter and sort all events          |
| `/events/:id`    | Event detail with registration and QR ticket|
| `/login`         | Sign in                                     |
| `/signup`        | Create account                              |
| `/dashboard`     | Student — registrations, favourites, profile|
| `/admin`         | Admin — events, registrations, analytics    |

### Build for production

```bash
npm run build
# Output: frontend/dist/
```

---

## Connecting your Neon PostgreSQL database

1. Create a project at [neon.tech](https://neon.tech).
2. Copy the connection string from the Neon dashboard (format: `postgresql://user:pass@host/db?sslmode=require`).
3. Open the **SQL Editor** in Neon and paste the contents of `database/schema.sql`, then run it.
4. Optionally run `database/seed.sql` for sample data.
5. Set `DATABASE_URL` in your backend `.env` file (see `backend/.env.example` once Phase 2 is built).

---

## Deploying the frontend to Vercel

1. Push the repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo.
3. Set **Root Directory** to `frontend`.
4. Vercel auto-detects Vite. No build command changes needed.
5. Add environment variable: `VITE_API_BASE_URL` = your Render backend URL (Phase 2).
6. Deploy.

---

## Deploying the backend to Render (Phase 2)

1. Go to [render.com](https://render.com) → **New Web Service**.
2. Connect your GitHub repo; set **Root Directory** to `backend`.
3. Build command: `npm install`
4. Start command: `node src/index.js` (or `npm start`)
5. Add environment variables from `backend/.env.example`.
6. Set `DATABASE_URL` to your Neon connection string.
7. Deploy. Copy the Render URL and paste it into Vercel's `VITE_API_BASE_URL`.

---

## Design system

| Token         | Value     | Usage                  |
|---------------|-----------|------------------------|
| Ivory         | `#F7F5EF` | Page background        |
| Charcoal      | `#202124` | Text, dark surfaces    |
| Vermilion     | `#FF5533` | Primary accent, CTAs   |
| Lime          | `#C8E86B` | Success, free badge    |
| Soft blue     | `#D9E8FF` | Info, Tech category    |
| Muted grey    | `#747474` | Secondary text         |
| Border        | `#E9E5DC` | Dividers, card borders |

Fonts: **Space Grotesk** (headings) · **Plus Jakarta Sans** (body) · **IBM Plex Mono** (labels/code)

---

## Security notes (for Phase 2)

- Passwords hashed with bcrypt (cost factor 12).
- JWT authentication with short expiry (15 min access + 7 day refresh).
- Admin routes protected by role middleware on the backend.
- Duplicate registrations prevented by a `UNIQUE (event_id, user_id)` constraint.
- Overbooking prevented by a checked `capacity` query inside a transaction.
- All inputs validated with Zod on the backend.
- `.env` files are gitignored — use `.env.example` as the template.
