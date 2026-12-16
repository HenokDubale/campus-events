# Campus Events – Frontend

CodeOps Module 4 student project. A responsive campus events website built with
**Next.js (App Router) + TypeScript + React + CSS**. It talks to the existing
**NestJS Campus Events API** using the native **Fetch API** (no Axios, no React Router).

## Features

- **Home** – hero section, navigation bar, the next upcoming events, link to all events
- **All events** – event cards, category / location / publication-status filters,
  sorting (date or title, ascending or descending), pagination, title search
- **Event details** – full event information plus its sessions (`/events/[id]`)
- **Session details** – session time, room and the related event (`/events/[id]/sessions/[sessionId]`)
- **Create event** – validated form; shows a success message, clears the form and links to the new event
- Loading, error, empty, not-found, success and form-validation states
- Responsive layout for desktop, tablet and mobile

## Technologies

Next.js 16 · React 19 · TypeScript · Fetch API · plain CSS (`src/app/globals.css`)

## Installation

```bash
npm install
```

## Backend URL configuration

Create `.env.local` in the project root (a ready-made one is included; `.env.example` is a copy):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

The NestJS backend from the Module 4 guide listens on port 3001. Change the address if yours uses another port. **Restart the dev server after changing it.**

## Start the development server

```bash
npm run dev
```

Open **http://localhost:3000** (start the NestJS backend first, on port 3001).

### CORS (important)

Lists and detail pages are fetched on the Next.js server, but the **create-event form posts from the
browser**. Your NestJS API must allow the frontend origin, otherwise the browser blocks the request.
The provided `campus-events-backend` already enables it (`CORS_ORIGINS` in its `.env`). If you use your own backend, add this in `main.ts`:

```ts
app.enableCors({ origin: "http://localhost:3000" });
```

### No backend available? Use the mock API

```bash
npm run mock-api   # serves sample data at http://localhost:3001/api
```

It implements the same routes, query parameters and response shapes as the guide, so you can
develop and test the whole frontend with it. Use the real NestJS API for your final demonstration.

## Other commands

```bash
npm run build   # production build
npm run start   # run the production build on port 3000
npm run lint    # ESLint
```

## Project structure

```
src/
  app/
    layout.tsx                      shared layout (Navbar + Footer)
    page.tsx                        Home / dashboard
    events/page.tsx                 All events (filters, sorting, pagination)
    events/[id]/page.tsx            Event details + sessions
    events/[id]/sessions/[sessionId]/page.tsx   Session details
    create-event/page.tsx           Create event
    error.tsx, not-found.tsx        Global error / 404 screens
  components/                       Navbar, EventCard, EventFilters, EventsList, SearchBar,
                                    Pagination, CreateEventForm, Loading, ErrorState, ...
  services/eventService.ts          All fetch() calls to the API
  types/event.ts                    Event, Session, PaginatedEvents, ...
  lib/                              date formatting and category list
mock-api/server.mjs                 Optional stand-in backend for testing
```

## How the frontend talks to the API

1. `src/services/eventService.ts` reads `NEXT_PUBLIC_API_BASE_URL` and wraps every endpoint in a
   function (`getEvents`, `getUpcomingEvents`, `getEventById`, `getEventSessions`, `getSessionById`,
   `createEvent`). Each uses `fetch()`, checks `response.ok`, and throws an `ApiError` on failure.
2. Page components (Server Components) call these functions and render the result.
3. Filters, sorting and page number are stored in the URL (`/events?category=technology&sortBy=title&page=2`).
   The events page forwards them as query parameters to `GET /api/events`.
4. **Title search is done in the browser** on the events already fetched for the current page, because
   the API has no search endpoint. Only `EventsList`, `EventFilters`, `Navbar`, `SearchBar` and
   `CreateEventForm` use `"use client"`.
5. `CreateEventForm` validates the fields, sends `POST /api/events` with `fetch()` and
   `JSON.stringify()`, then shows a success or error message.

If your backend returns different shapes, adjust `toArray()` / `unwrap()` in the service file.

## Testing checklist

| # | Test | Expected result |
|---|------|-----------------|
| 1 | Open the home page | Dashboard loads |
| 2 | Open All events | Events are displayed |
| 3 | Filter by category | Matching events appear |
| 4 | Filter by location | Matching events appear |
| 5 | Search by title | Matching events appear |
| 6 | Change sorting | Event order changes |
| 7 | Use pagination | Correct page appears |
| 8 | Open event details | Correct event appears |
| 9 | View event sessions | Related sessions appear |
| 10 | Open `/events/does-not-exist` | Not-found message appears |
| 11 | Submit a valid event | Event is created |
| 12 | Submit an incomplete form | Validation messages appear |
| 13 | Stop the backend and reload | Error message appears, no crash |

## Submission checklist

- [ ] GitHub repository link
- [ ] This README
- [ ] Screenshots of the main pages
- [ ] Evidence of API integration (screenshots or short demo)
- [ ] Working app connected to the NestJS backend

## Notes

- Dates are displayed in campus time (Africa/Addis_Ababa) so the server and browser always agree.
  Change `TIME_ZONE` in `src/lib/format.ts` if needed.
- Categories offered in the filter and form are listed in `src/lib/constants.ts`.
