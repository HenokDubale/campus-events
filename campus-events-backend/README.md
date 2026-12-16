# Campus Events – NestJS Backend

CodeOps Module 4 backend. A REST API for campus events and sessions built with **NestJS + TypeScript**,
with **in-memory storage** (no database), plus request-logging **middleware**, an optional **API-key guard**,
a **timing interceptor**, and **pipes / DTO validation** (`ParseIntPipe`, `ValidationPipe`).
It is the API used by the Next.js frontend (`campus-events-frontend`).

## Setup

```bash
npm install
cp .env.example .env      # a ready-made .env is already included
npm run start:dev         # http://localhost:3001/api
```

| Command | Purpose |
|---------|---------|
| `npm run start:dev` | Run with auto-reload |
| `npm run build` / `npm run start:prod` | Production build and run |
| `npm run test:e2e` | Run the automated API tests (16 tests) |

### Environment variables (`.env`)

| Variable | Default | Meaning |
|----------|---------|---------|
| `PORT` | `3001` | Port the API listens on |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Frontend origins allowed to call the API from the browser |
| `CLASSROOM_API_KEY` | *(empty)* | If set, `POST /api/events` requires the header `x-api-key: <value>`. Empty = guard off |

## API routes

Base URL: `http://localhost:3001/api`

| Method | Endpoint | Purpose | Success |
|--------|----------|---------|---------|
| GET | `/events` | List events (filters, sorting, pagination) | 200 |
| GET | `/events/upcoming` | Events dated today or later, soonest first | 200 |
| GET | `/events/:id` | One event | 200 / 404 |
| GET | `/events/:id/sessions` | Sessions of an event | 200 / 404 |
| GET | `/events/:id/sessions/:sessionId` | One session of that event | 200 / 404 |
| POST | `/events` | Create an event | 201 / 400 / 401 |
| GET | `/events/example?page=2` | `ParseIntPipe` teaching example | 200 / 400 |

Query parameters for `GET /events`: `category`, `location` (contains, case-insensitive), `isPublished`
(`true`/`false`), `sortBy` (`eventDate` or `title`), `order` (`asc` or `desc`), `page` (≥ 1), `limit` (1–100).

```json
{ "items": [ { "id": "evt-101", "title": "Intro to Cloud Computing", "description": "…",
               "location": "Engineering Block, Room 2", "eventDate": "2026-12-19T06:00:00.000Z",
               "category": "technology", "isPublished": true } ],
  "total": 8, "page": 1, "limit": 5, "totalPages": 2 }
```

`/events/upcoming` and the two session endpoints return plain arrays / objects.
Errors use Nest's standard shape: `{ "statusCode": 400, "message": ["title should not be empty"], "error": "Bad Request" }`.

## In-memory data storage

`EventsService` keeps events and sessions in arrays. Sample data is created at start-up with dates
relative to *today*, so "upcoming" always has data. **Everything resets when the server restarts.**
New events get ids `evt-109`, `evt-110`, …

## Request lifecycle

```
Request → Middleware → Guard → Interceptor (before) → Pipe → Controller → Service
                                                                  ↓
Response ← Interceptor (after) ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ←
(Exceptions thrown anywhere are turned into HTTP errors by the exception filter)
```

| Stage | File | What it does here |
|-------|------|-------------------|
| Middleware | `src/common/logger.middleware.ts` | Logs `METHOD URL time`, adds an `X-Request-Id` header, calls `next()` |
| Guard | `src/common/api-key.guard.ts` | Optional: protects `POST /events` with `x-api-key` |
| Interceptor | `src/common/timing.interceptor.ts` | Logs `Request started` and `Request completed in Xms` |
| Pipe | `src/setup-app.ts`, `src/events/dto/*` | `ValidationPipe` (global) validates DTOs; `ParseIntPipe` on `/events/example` |
| Controller | `src/events/events.controller.ts` | Maps routes to service calls |
| Service | `src/events/events.service.ts` | Filtering, sorting, pagination, in-memory storage |

## Validation rules

**Create event body** (`CreateEventDto`): `title`, `description`, `location`, `category` – non-empty strings;
`eventDate` – ISO 8601 date string; `isPublished` – boolean. Unknown properties are removed (`whitelist: true`).

**List query** (`QueryEventsDto`): `page` integer ≥ 1, `limit` integer 1–100, `sortBy` ∈ {eventDate, title},
`order` ∈ {asc, desc}, `isPublished` ∈ {true, false}. Invalid values return **400**.

## How to test (Git Bash / macOS / Linux)

```bash
# Middleware – watch the server terminal: "[1a2b3c4d] GET /api/events at 10:30:15"
curl -i http://localhost:3001/api/events            # response has an X-Request-Id header

# Interceptor – the terminal also shows "Request completed in 2ms"

# Pipes
curl -i "http://localhost:3001/api/events/example?page=2"       # 200
curl -i "http://localhost:3001/api/events/example?page=hello"   # 400 (ParseIntPipe)
curl -i "http://localhost:3001/api/events?page=hello"           # 400 (ValidationPipe on query)
curl -i -X POST http://localhost:3001/api/events -H "Content-Type: application/json" \
  -d '{"title":"","eventDate":"nope"}'                          # 400 (ValidationPipe on body)

# Create a valid event -> 201
curl -i -X POST http://localhost:3001/api/events -H "Content-Type: application/json" \
  -d '{"title":"Intro to Cloud Computing","description":"A beginner-friendly campus workshop.","location":"Engineering Block, Room 2","eventDate":"2026-12-04T09:00:00.000Z","category":"technology","isPublished":true}'

# Missing event -> 404
curl -i http://localhost:3001/api/events/evt-999
```

**Guard:** set `CLASSROOM_API_KEY=classroom-demo-key` in `.env`, restart, then:

```bash
curl -i -X POST http://localhost:3001/api/events -H "Content-Type: application/json" -d '{...valid body...}'   # 401
curl -i -X POST http://localhost:3001/api/events -H "Content-Type: application/json" \
  -H "x-api-key: classroom-demo-key" -d '{...valid body...}'                                                  # 201
```

> The frontend does not send `x-api-key`. Keep the guard **off** (empty key) when using the frontend, and never put a
> real secret in browser code or a `NEXT_PUBLIC_` variable.

### Backend testing checklist

| # | Test | Expected | Covered by `npm run test:e2e` |
|---|------|----------|:---:|
| 1 | GET all events | 200 | ✅ |
| 2 | Filter by category | Matching events | ✅ |
| 3 | Filter by publication status | Matching events | ✅ |
| 4 | Sort and paginate | Correct order and page | ✅ |
| 5 | Upcoming events | Dated today or later | ✅ |
| 6 | Get existing event | 200 | ✅ |
| 7 | Get missing event | 404 | ✅ |
| 8 | Get event sessions | Related sessions | ✅ |
| 9 | Create valid event | 201 | ✅ |
| 10 | Create invalid event | 400 | ✅ |
| 11 | Middleware | Request logged | ✅ (`X-Request-Id`) |
| 12 | Guard | Missing/invalid key rejected when enabled | ✅ |
| 13 | Interceptor | Execution time logged | ✅ |
| 14 | ParseIntPipe | Invalid number → 400 | ✅ |
| 15 | ValidationPipe | Invalid DTO → 400 | ✅ |

## Project structure

```
src/
  main.ts                  bootstrap: port, CORS, global setup
  setup-app.ts             global prefix "api" + ValidationPipe (shared with tests)
  app.module.ts            registers the middleware, ConfigModule, EventsModule
  common/                  logger.middleware.ts, api-key.guard.ts, timing.interceptor.ts
  events/                  controller, service, module, interfaces
  events/dto/              create-event.dto.ts, query-events.dto.ts
test/events.e2e-spec.ts    automated tests for the checklist
```

## Notes

- Middleware is registered with `forRoutes({ path: '*path', method: RequestMethod.ALL })`. The guide's
  `forRoutes("*")` is the older Express 4 syntax; NestJS 11 uses Express 5, which needs a named wildcard.
- Static routes (`/events/upcoming`, `/events/example`) are declared **before** `/events/:id`, otherwise `:id` would match them.
