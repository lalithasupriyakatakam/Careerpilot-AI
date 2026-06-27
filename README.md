# CareerPilot AI

**Your Personal Career Operating System** — one platform to analyze and build your resume, find internships, practice interviews, track applications, and learn the skills you're missing.

## What's in here

A full-stack monorepo: a TypeScript/Express API backed by PostgreSQL + Redis, and a React/TypeScript frontend. AI features (resume analysis, the AI Career Mentor, the AI mock interviewer, and the AI resume builder) run through a single pluggable provider layer that can call Anthropic, OpenAI, or a deterministic mock — useful for local dev and CI without burning API credits.

## Features

| Feature | Status |
|---|---|
| Auth (email/password, Google OAuth, JWT, password reset, email verification) | ✅ |
| Resume Analyzer (ATS score, missing skills, grammar, keywords) | ✅ |
| AI Resume Builder (summaries, bullets, skills section, cover letters) | ✅ |
| Internship Finder (search/filter, bookmarks) | ✅ |
| Application Tracker (Kanban board, stage history) | ✅ |
| Interview Preparation (DSA/SQL/System Design/Behavioral + AI mock interviewer) | ✅ |
| Coding Tracker (LeetCode + GitHub sync, streaks, heatmap) | ✅ |
| Skill Roadmap (AI-generated, with progress tracking) | ✅ |
| AI Career Mentor (context-aware chat) | ✅ |
| Analytics Dashboard (funnel metrics, charts) | ✅ |
| Admin Dashboard (internships, users, reports, platform analytics) | ✅ |

## Quick start

### 1. Clone and configure

```bash
git clone <your-fork-url> careerpilot-ai
cd careerpilot-ai
cp backend/.env.example backend/.env
# Edit backend/.env — at minimum set DATABASE_URL. Everything else has safe dev fallbacks
# (no SMTP configured? emails are logged instead of sent. no AI key? AI calls return a mock response.)
```

### 2. Run with Docker (recommended)

```bash
docker compose up --build
```

This starts Postgres, Redis, the backend (port 4000), and the frontend (port 5173).

### 3. Or run locally without Docker

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
npm run dev          # http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev           # http://localhost:5173
```

### 4. Seed some internships (optional)

The Admin Dashboard lets an `ADMIN`-role user add internships through the UI. Promote your first user
to admin directly in the database (or via Prisma Studio: `npm run prisma:studio` in `backend/`):

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

## Project structure

See [`docs/SYSTEM_DESIGN.md`](./docs/SYSTEM_DESIGN.md) for the full architecture, and
[`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) for every endpoint. Short version:

```
backend/    Express + TypeScript API, Prisma/PostgreSQL, Redis cache, JWT auth
frontend/   React + TypeScript + Tailwind + Redux Toolkit SPA
docs/       Architecture notes
tests/      End-to-end tests (Playwright) covering the full stack
docker/     Dockerfiles for backend and frontend
```

## Testing

```bash
# Backend unit/integration tests (Jest + Supertest)
cd backend && npm test

# End-to-end tests (Playwright) — backend + frontend must both be running
cd tests && npm install && npx playwright install --with-deps && npm test
```

## Tech stack

**Frontend:** React, TypeScript, Tailwind CSS, Redux Toolkit
**Backend:** Node.js, Express.js, TypeScript
**Database:** PostgreSQL (via Prisma), Redis
**Auth:** JWT, Google OAuth
**Storage:** Cloudinary (resume PDFs)
**Email:** Nodemailer
**Testing:** Jest, Supertest, Playwright
**Deployment:** Vercel (frontend), Railway/Render (backend), Neon (Postgres)
**CI/CD:** GitHub Actions
**Docs:** Swagger/OpenAPI (served at `/api/docs` once the backend is running)

## Deployment

See [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md).

## License

MIT — see `LICENSE` (add one before making the repo public if you want this enforced).
