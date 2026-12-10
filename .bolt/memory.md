# Project memory

## Product intent & audience

- Frontend for a Spring Boot backend called **TourProject** — an Ethiopia-focused travel/tour booking app (destinations measured by `distanceFromAddis`).
- Users browse destinations, plan tours; admins manage destinations and create admin accounts.
- Hard requirement: frontend must strictly mirror backend contracts — no invented endpoints, no renamed fields.

## Brand personality & voice

- Clean, friendly, travel-oriented; friendly error copy ("could not reach the API", "admin access required").

## Visual design & UX direction

- Vite + React + TypeScript + Tailwind; lucide-react icons (per `.bolt/prompt`).
- Photo hero on destinations page; card grid with cost, temperature, state, category badges.
- Modals for plan-tour and auth (sign in / sign up); filter dropdowns for category/state.
- Responsive layout; friendly API-unreachable banner instead of crashes when backend is down.

## Decisions, constraints & rationale

- Backend `application.yml` confirmed: `server.servlet.context-path: /api/tour`, port 8080. Default base URL baked in as `http://localhost:8080/api/tour`; `.env` example documents this. No user-side config needed unless context path is removed.
- Endpoint contract confirmed: destinations `GET /destination/` (query: `category`, `state`), `GET /destination/search/{id}`, `POST /destination/save`, `PUT /destination/update/{id}`, `DELETE /destination/delete/{id}`; auth `POST /auth/signup`, `POST /auth/signup/admin`; tours `GET /tours`, `GET /tours/search` (query: `q`, `category`, `state`), `POST /tours`, `DELETE /tours/{tourId}`.
- Auth = HTTP Basic (`Authorization: Basic base64(username:password)`); credentials stored locally and attached to every authenticated request.
- Role handling: backend never returns role after sign-in, so admin UI is shown to any signed-in user; backend 403 + "admin access required" is surfaced. "Admin" badge only shown when role is actually known (from signup response).
- Error handling: client parses failed responses and surfaces backend `message` field when present; falls back to friendly defaults; network failures prompt user to check the Network tab (CORS / wrong context path diagnosis).
- CORS: frontend and backend are different origins — backend must allow the frontend origin plus `Authorization` and `Content-Type` headers. Provided a `CorsConfigurationSource` bean plus `cors(withDefaults())` in the security filter chain (bean alone isn't picked up with Spring Security).
- Mixed-content limitation (explained to user): the Bolt preview is served over HTTPS, so browsers block calls to `http://localhost:8080` — the API-unreachable banner is expected in preview regardless of backend health. Solution communicated: run frontend locally (`npm install`, `npm run dev`, open `http://localhost:5173`), then verify `http://localhost:8080/api/tour/destination/` loads directly in a tab before blaming CORS.
- POST /tours body: `{ destinationID: number, plannedDate: string | null, notes: string | null }` — `plannedDate: null` when date field is empty.
- `SavedTourResponse` shape inferred as `{ id, destinationID, plannedDate, notes }`; destination details joined client-side by ID.
- Typecheck and production build pass after base URL change.

## Open questions & assumptions

- Confirm actual `SavedTourResponse` fields and error response shapes (original spec truncated).
- Confirm category values (used in filters) and whether `category`/`state` are free strings or enums.
- Signup response includes `role`, but sign-in returns nothing — consider asking backend to expose role for cleaner admin UX.
- Awaiting user result: whether the app works after running locally with the provided CORS config applied.