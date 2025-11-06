<!--
Short, focused instructions for AI coding agents working on this repo.
Keep this file ~20-50 lines. Reference concrete files and patterns only.
-->

# Copilot instructions — Vibe Commerce (E-Commerce Cart)

Purpose: help an AI code agent become productive quickly in this small full-stack app.

- Project shape: frontend (Vite + React + Tailwind) in `/frontend` and backend (Node + Express + Mongoose) in `/backend`.
- Start point: `README.md`, `setup.sh` and `start.sh` show install & run flow. Backend seeds products on server start (`/backend/src/seed/seedProducts.js`).

Key patterns and conventions (do not change without tests):

- Single mock user: backend uses a fixed MOCK_USER_ID (`mock-user-1`) in `backend/src/routes/cart.js` and `checkout.js`. Cart persistence is keyed by `userId`.
- Product model: `backend/src/models/Product.js` (fields: title, price, image, description). Cart items reference products by ObjectId (`backend/src/models/Cart.js`).
- Seeding behavior: server seeds products if empty at start (`server.js` -> `seedProductsIfEmpty`). Tests and features may rely on that seed data.
- API surface (express routes):
  - GET /api/products -> `backend/src/routes/products.js`
  - GET/POST/DELETE /api/cart -> `backend/src/routes/cart.js`
  - POST /api/checkout -> `backend/src/routes/checkout.js`

Notable implementation details an AI should respect:

- Frontend API base should be provided via `VITE_API_BASE` (see `frontend/.env`). `frontend/src/App.jsx` now reads `import.meta.env.VITE_API_BASE` with a fallback to `http://localhost:5000`. When modifying network code or running locally, prefer using the environment-driven ports in `start.sh`/`.env`. If changing the frontend base URL, update `start.sh` or `vite` proxy config accordingly.
- Error handling: routes return JSON { message } and many places use status codes (400/404/500). Keep using this convention.
- DB connection: `backend/src/config/db.js` reads `MONGODB_URI` and `MONGODB_DB` from env; seeding and startup rely on a successful connection.

Developer workflows and commands (explicit):

- Initial setup (project root): run `./setup.sh` (installs npm deps and copies `backend/env.example` to `backend/.env` if missing).
- Start both services (project root): run `./start.sh`. This starts the backend (npm start) in background and then runs the frontend dev server.
- Backend dev: `cd backend && npm run dev` (uses nodemon). Backend production: `npm start`.
- Frontend dev: `cd frontend && npm run dev` (Vite). Build: `npm run build`.

When editing code, focus on these files for the behavior in this repo:

- Server entry + startup: `backend/server.js` (connects DB, seeds products, mounts routes)
- DB helpers: `backend/src/config/db.js`
- Models: `backend/src/models/{Product.js,Cart.js}`
- Routes: `backend/src/routes/{products.js,cart.js,checkout.js}`
- Frontend UI + API: `frontend/src/App.jsx` (contains in-app API helper and UI flows). Small components live in same file.

Quick checks an AI should run before proposing changes:

- Verify port alignment: confirm frontend API base and backend PORT agree (search `http://localhost:` in `frontend/src`).
- Preserve seed assumptions: if you alter product data shape, update `seed/seedProducts.js`.
- Keep mock-user behavior explicit: changing auth or user handling requires adding tests or a migration note.

Edge-cases and tests to include for non-trivial edits:

- Cart concurrency: updates replace qty for existing cart items (`cart.js` logic). Tests should assert update vs append behavior.
- Checkout clears the cart — ensure receipt shape `{ receipt: { name, email, total, timestamp } }` remains stable.

If you're unsure about a change, open a concise PR and include:

- files touched, short reason, and a failing test or a manual repro (curl + expected JSON). Keep PRs small.

Questions for maintainers (left as TODOs for humans):

- Frontend uses `VITE_API_BASE` (recommended). If you change the default, update `frontend/.env` or `start.sh` so the dev/start scripts and Vite proxy remain in sync.
- Are there plans to support multiple users or authentication?
