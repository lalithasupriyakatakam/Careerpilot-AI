# Deployment Guide

Target setup: **Frontend → Vercel**, **Backend → Railway or Render**, **Database → Neon
(PostgreSQL)**, with GitHub Actions handling CI before every deploy.

---

## 1. Database — Neon

1. Create a project at [neon.tech](https://neon.tech), get the pooled connection string.
2. Set it as `DATABASE_URL` wherever the backend runs (see step 3).
3. Run migrations against it once, from your machine or CI:
   ```bash
   cd backend
   DATABASE_URL="<neon-connection-string>" npx prisma migrate deploy
   ```

## 2. Redis

Any managed Redis works (Railway/Render both offer an add-on; Upstash is a good serverless option).
Set the URL as `REDIS_URL`. The app degrades gracefully without Redis — useful for a first deploy
before you've provisioned it, but plan to add it before relying on caching/job features.

## 3. Backend — Railway or Render

Both platforms can build directly from `docker/backend.Dockerfile` (recommended, since it bakes in
`prisma generate` + `npm run build`) or from a native Node buildpack pointed at the `backend/`
subdirectory.

**Railway:**
1. New Project → Deploy from GitHub repo → select this repo.
2. Set the service's root directory to `backend` (or use the Dockerfile build with repo root as
   context — `docker/backend.Dockerfile` expects to be built from the **repo root**, not `backend/`).
3. Add all variables from `backend/.env.example` in the Railway dashboard, pointing `DATABASE_URL`
   and `REDIS_URL` at Neon/your Redis instance, and `CLIENT_URL` at your eventual Vercel URL.
4. Railway auto-detects the exposed port; confirm it matches `PORT` (default `4000`).

**Render (alternative):**
1. New → Web Service → connect repo, set root directory to `backend`, build command
   `npm install && npx prisma generate && npm run build`, start command `npm start`.
2. Add environment variables as above. Render's free tier spins down on idle — fine for a portfolio
   project, just expect a cold-start delay on the first request after inactivity.

After the first deploy, confirm `GET https://<your-backend-url>/health` returns `{ status: "ok" }`
and `https://<your-backend-url>/api/docs` loads the Swagger UI.

## 4. Frontend — Vercel

1. Import the repo in Vercel, set the project's root directory to `frontend`.
2. Build command: `npm run build` (Vercel auto-detects Vite). Output directory: `dist`.
3. Environment: the frontend talks to the backend via the `/api` prefix proxied in dev (`vite.config.ts`).
   In production, either:
   - Put the frontend and backend behind the same domain via a reverse proxy / Vercel rewrites
     (`vercel.json` rewrite of `/api/*` → your backend URL), **or**
   - Set `axios`'s `baseURL` in `frontend/src/services/api.ts` to the full backend URL via a
     `VITE_API_BASE_URL` env var if you'd rather call it directly cross-origin (remember to set
     `CLIENT_URL` on the backend to the Vercel URL so CORS allows it).
4. Deploy. Vercel gives you preview deployments per PR for free — pair this with the GitHub Actions
   workflow below so previews only happen after lint/build/test pass.

## 5. Cloudinary, SMTP, Google OAuth, AI provider

These are all optional for getting something running, but needed for full functionality:

- **Cloudinary:** create a free account, copy cloud name/API key/secret into the backend env. Without
  it, resume uploads still work end-to-end but use a placeholder URL instead of a real CDN link.
- **SMTP (Nodemailer):** any provider works (Gmail app password, SendGrid, Postmark, etc.). Without
  it configured, verification/reset emails are logged to the backend console instead of sent —
  fine for local dev, not for a real deployment.
- **Google OAuth:** create credentials in Google Cloud Console, add your Vercel URL to authorized
  origins, set `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_CALLBACK_URL`.
- **AI provider:** set `AI_PROVIDER=anthropic` (or `openai`) plus the matching API key. Without a key,
  AI features return a clearly-labeled mock response instead of failing — useful for a demo deploy
  you don't want to pay AI API costs on, but you'll want a real key before showing this to recruiters.

## 6. CI/CD

`.github/workflows/ci.yml` runs on every push/PR to `main`/`develop`: backend lint+build+test against
a throwaway Postgres service container, frontend lint+build, then Playwright e2e against both. Treat
this as the gate before merging — Vercel/Railway/Render auto-deploy on push to `main`, so a red CI
run on `main` means a broken deploy went out. Consider branch protection requiring the CI check to
pass before merge.

## 7. Monitoring

Set `SENTRY_DSN` in the backend env to start capturing unhandled errors (the error middleware
already logs everything via Winston; wiring in `@sentry/node` at the top of `server.ts` is the only
step left — not included by default to avoid forcing a Sentry account on anyone just trying the repo
locally).

## Rollback

Railway/Render and Vercel both keep previous deploys one click away. Since refresh tokens are
DB-backed and migrations are additive-by-default with Prisma, rolling back the app without rolling
back the database is generally safe — just be cautious rolling back *past* a migration that dropped
a column still read by the older code.
