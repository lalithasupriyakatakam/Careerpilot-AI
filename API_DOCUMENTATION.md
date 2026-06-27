# API Documentation

Base URL: `/api` (e.g. `http://localhost:4000/api` in dev)

Interactive Swagger UI is also served at **`/api/docs`** once the backend is running.

Authenticated routes expect `Authorization: Bearer <accessToken>`. Access tokens expire in 15 minutes
by default (`JWT_ACCESS_EXPIRY`); use `/auth/refresh` with the stored refresh token to get a new pair.

---

## Auth — `/api/auth`

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/register` | – | `{ email, password, name }` | Create account, sends verification email, returns tokens |
| POST | `/login` | – | `{ email, password }` | Returns `{ user, accessToken, refreshToken }` |
| POST | `/google` | – | `{ idToken }` | Login/signup via Google ID token |
| POST | `/refresh` | – | `{ refreshToken }` | Rotates and returns a new token pair |
| POST | `/logout` | – | `{ refreshToken }` | Revokes the given refresh token |
| POST | `/verify-email` | – | `{ token }` | Confirms email from the verification link |
| POST | `/forgot-password` | – | `{ email }` | Always 200; sends reset email if the address exists |
| POST | `/reset-password` | – | `{ token, newPassword }` | Sets new password, revokes all sessions |

Auth endpoints are rate-limited to 20 requests / 15 min per IP.

---

## Resumes — `/api/resumes` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/upload` | multipart form, field `resume` (PDF, ≤5MB) | Parses + AI-analyzes the resume, stores it, returns the `Resume` record |
| GET | `/` | – | List the current user's resumes |
| GET | `/:id` | – | Get one resume (increments view count) |
| DELETE | `/:id` | – | Delete a resume |

`Resume` shape: `{ id, fileName, fileUrl, atsScore, missingSkills[], grammarIssues[], keywords[], suggestions[], views, createdAt }`

---

## AI Resume Builder — `/api/generate` (auth required)

| Method | Path | Body |
|---|---|---|
| POST | `/summary` | `{ role, yearsExperience, highlights }` |
| POST | `/experience-bullets` | `{ role, company, rawDescription }` |
| POST | `/skills` | `{ targetRole, knownSkills[] }` |
| POST | `/cover-letter` | `{ company, role, resumeSummary, whyThisCompany? }` |

All return `{ output: string }`. Rate-limited to 10 requests/min per IP (AI calls are expensive).

---

## Internship Finder — `/api/internships`

| Method | Path | Auth | Query/Body | Description |
|---|---|---|---|---|
| GET | `/` | – | `role, location, workMode, salaryMin, skills, page, pageSize` | Search/paginate active internships |
| GET | `/:id` | – | – | Get one internship |
| GET | `/bookmarks` | ✅ | – | List current user's bookmarks |
| POST | `/:id/bookmark` | ✅ | – | Bookmark an internship |
| DELETE | `/:id/bookmark` | ✅ | – | Remove bookmark |

---

## Application Tracker — `/api/applications` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/` | `{ companyName, roleTitle, internshipId?, notes? }` | Create application (stage: `APPLIED`) |
| GET | `/board` | – | Applications grouped by stage — feeds the Kanban UI |
| GET | `/stats` | – | Funnel metrics: OA success rate, interview rate, offer rate |
| GET | `/` | – | Flat list of all applications |
| PATCH | `/:id/stage` | `{ stage }` | Move to `APPLIED \| ASSESSMENT \| INTERVIEW \| OFFER \| REJECTED` (records stage history) |
| PATCH | `/:id` | `{ companyName?, roleTitle?, notes? }` | Update fields |
| DELETE | `/:id` | – | Delete application |

---

## Interview Prep — `/api/interview` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/questions` | query: `category?, difficulty?` | List question bank |
| POST | `/attempts` | `{ questionId, status, notes? }` | Record an attempt (`solved \| attempted \| skipped`) |
| GET | `/progress` | – | Solved count by category |
| POST | `/mock/turn` | `{ category, transcript? }` | One turn of the AI mock interviewer — send the running transcript, get the interviewer's next line |

---

## Coding Tracker — `/api/coding` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/stats` | – | Current stats: problems solved, streaks, heatmap |
| PUT | `/handles` | `{ leetcodeHandle?, githubHandle? }` | Set/update synced handles |
| POST | `/sync` | – | Pull latest LeetCode/GitHub activity and recompute streaks |

---

## Skill Roadmap — `/api/roadmaps` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/` | `{ targetRole }` | Generate a roadmap (template match, or AI-generated) |
| GET | `/` | – | List the user's roadmaps |
| PATCH | `/:id/step` | `{ skill, status }` | Update one step's status (`not_started \| in_progress \| done`) |

---

## AI Career Mentor — `/api/mentor` (auth required)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/chat` | `{ message }` | Send a message; the mentor replies with context from your resumes + applications |
| GET | `/history` | – | Full chat history |
| DELETE | `/history` | – | Clear chat history |

---

## Analytics — `/api/analytics` (auth required)

| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Aggregate dashboard: applications sent, OA/interview/offer rates, resume views, coding streak, skills progress |

---

## Admin — `/api/admin` (auth + `ADMIN` role required)

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/internships` | `{ title, company, location, workMode, skills[], salaryMin?, salaryMax?, description, applyUrl }` | Add an internship listing |
| PATCH | `/internships/:id/deactivate` | – | Deactivate (soft-delete) a listing |
| GET | `/users` | query: `page?, pageSize?` | Paginated user list |
| PATCH | `/users/:id/role` | `{ role }` | Promote/demote a user |
| GET | `/reports` | query: `status?` | List moderation reports |
| PATCH | `/reports/:id` | `{ status }` | Resolve a report (`reviewed \| dismissed`) |
| GET | `/analytics` | – | Platform-wide counts (users, applications, internships, resumes) |

---

## Error format

All errors return:

```json
{ "error": { "message": "Human-readable message", "details": { /* optional, e.g. validation errors */ } } }
```

## Rate limits

- General API: 300 requests / 15 min per IP
- Auth endpoints: 20 requests / 15 min per IP
- AI endpoints (resume analysis, generate, mentor, mock interviewer): 10 requests / min per IP
