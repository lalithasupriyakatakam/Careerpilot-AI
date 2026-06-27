# System Design

## Overview

CareerPilot AI is a fairly standard three-tier web app — React SPA → Express API → PostgreSQL —
with two things bolted on that shape a lot of the design: a pluggable AI layer, and a Kanban-style
state machine for tracking applications. This doc covers the decisions behind both, plus the rest
of the architecture.

```
┌─────────────┐      HTTPS       ┌──────────────┐      SQL       ┌────────────┐
│   React SPA │ ───────────────► │  Express API │ ──────────────► │ PostgreSQL │
│  (Vercel)   │ ◄─────────────── │  (Railway/   │ ◄────────────── │  (Neon)    │
└─────────────┘    JSON / REST   │   Render)    │     Prisma      └────────────┘
                                  │              │
                                  │              │──────► Redis (cache, future job queue)
                                  │              │──────► Cloudinary (resume PDFs)
                                  │              │──────► Nodemailer/SMTP (auth emails)
                                  │              │──────► Anthropic / OpenAI (AI features)
                                  └──────────────┘
```

## Why this stack

- **Express + TypeScript over a heavier framework (Nest, etc.):** the feature surface is wide but
  each feature's logic is shallow (CRUD + one AI call, mostly). A thin layer of routes/controllers/
  services keeps things navigable without DI-container ceremony.
- **Prisma over a raw query builder:** the schema is genuinely relational (Users → Resumes →
  Applications → StageEvents, etc.) and changes often during early development. Prisma's migration
  workflow and generated types are worth the runtime overhead at this scale.
- **Redis:** currently used for ephemeral caching and is wired into the app at boot, but most routes
  don't depend on it yet — the app degrades gracefully if Redis is unreachable (see `config/redis.ts`).
  It's the natural place to add a job queue (BullMQ) for scheduled coding-tracker syncs later.
- **Cloudinary over raw S3:** resume PDFs need to be stored somewhere with a CDN URL, and Cloudinary's
  free tier and SDK are simpler for a project this size. Swappable behind `cloudinary.service.ts`.

## The pluggable AI layer

Four features call an LLM: Resume Analyzer (ATS scoring), AI Resume Builder (summaries/bullets/
cover letters), AI Career Mentor (chat), and the AI Mock Interviewer. Rather than each calling
Anthropic or OpenAI's SDK directly, they all go through `services/ai.service.ts`, which exposes
two functions:

- `generateText(messages, options)` — free-form text completion
- `generateJSON<T>(messages, options)` — same, but instructs the model to return only JSON and
  parses it for you (used for ATS analysis and roadmap generation)

The provider is chosen by `AI_PROVIDER` env var (`anthropic` | `openai`), and **falls back to a
deterministic mock response automatically if no API key is configured** — this is what lets CI and
fresh local clones run the whole app (including hitting AI endpoints) without secrets. Swapping
providers, or adding a third, means touching one file.

## Application Tracker as a state machine

`Application.stage` is a five-state enum (`APPLIED → ASSESSMENT → INTERVIEW → OFFER` / `REJECTED`).
Rather than just storing current stage, every transition is appended to a `StageEvent` table
(`application.service.ts::moveStage`). This is what powers two things later: the Analytics
Dashboard's funnel rates (OA success / interview / offer rate — computed by comparing stage counts,
not by guessing from timestamps), and, if needed later, time-in-stage metrics. The Kanban UI
(`GET /applications/board`) is just the same data grouped by stage — there's no separate "board"
concept in the database, which keeps drag-and-drop reordering trivial (it's just a stage update).

## Auth design

- Access tokens are short-lived JWTs (15 min default) carrying `{ sub, email, role }`, verified
  per-request in `auth.middleware.ts` with no DB hit — keeps protected routes fast.
- Refresh tokens are opaque, stored in `RefreshToken` (DB-backed, not just signed JWTs) so they can
  be **revoked** — logout, password reset, and token rotation all delete rows rather than relying on
  short expiry alone.
- Google OAuth verifies the ID token server-side via `google-auth-library` and either links it to an
  existing email or creates a new (pre-verified) account.
- Password reset and email verification use random tokens with expiry, stored directly on `User`
  rather than a separate table — simple enough at this scale, and avoids a join on every auth check.

## Resume Analyzer pipeline

1. Multer buffers the upload in memory (no disk writes) and rejects non-PDF / >5MB files.
2. `pdf-parse` extracts text. If extraction yields too little text (e.g. a scanned image PDF with
   no OCR), the upload is rejected early with a clear message rather than sending garbage to the AI.
3. The buffer is uploaded to Cloudinary for permanent storage (falls back to a local placeholder URL
   in dev if Cloudinary isn't configured, so the upload flow still works end-to-end).
4. The extracted text goes to `generateJSON` with a structured prompt asking for ATS score, missing
   skills, grammar issues, keywords, and suggestions in one shot — one AI call per upload, not five.
5. Result is persisted on the `Resume` row and returned to the client.

## AI Career Mentor's context

The mentor isn't just a chat wrapper — `mentor.service.ts::buildUserContext` pulls the user's latest
resume score + missing skills and their application stage breakdown into the system prompt on every
turn, so "why am I getting rejected?" gets an answer grounded in their actual data instead of generic
advice. Chat history is persisted (`MentorChat` table) and the last 20 messages are replayed as
conversation context — bounded so token usage doesn't grow unbounded in long-running conversations.

## Rate limiting tiers

Three `express-rate-limit` instances (`middleware/rateLimiter.ts`):
- General API: generous (300/15min) — just an abuse backstop.
- Auth endpoints: tighter (20/15min) — these are the ones credential-stuffing bots hit.
- AI endpoints: tightest (10/min) — these cost real money per call, separate from auth abuse.

## What's intentionally simple (and the upgrade path)

- **No background job runner yet.** Coding-tracker sync is triggered on-demand via `POST
  /coding/sync` rather than a cron job. Redis + BullMQ is the natural next step for nightly syncs.
- **Skill roadmap templates are hardcoded for a few common roles** (`roadmap.service.ts`), with AI
  generation as a fallback for anything else — keeps common cases fast and free, AI for the long tail.
- **No caching layer is actually used for reads yet** despite Redis being wired up — the dataset size
  doesn't warrant it currently. The connection is established at boot so it's a one-line change to
  start caching, e.g., internship search results.
- **Admin auth is role-based, not a separate app** — simplest thing that works for a single-tenant
  internal tool; would need real audit logging (the `Report` model is a start) before scaling to
  multiple admins with different permission levels.
