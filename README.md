# ExamLabs LK

Past papers, marking schemes, MCQ and structured-essay practice for O-Level students, with an admin panel for managing content.

```
backend/    Express 5 + MongoDB REST API
frontend/   React 19 + Vite app: public site, student area and admin panel (/admin)
```

There is a single frontend and a single login. The account's role decides what you see:

| Role    | After sign-in | Can access |
|---------|---------------|------------|
| `user`  | `/dashboard`  | Public pages, dashboard, exams, favorites, settings |
| `admin` | `/admin`      | Everything above, plus the admin panel (statistics, add/edit/delete content) |

New sign-ups (email or Google) are always `user`. Admins are promoted from the command line (see below).

## Getting started

Requires Node.js 22 or newer.

```bash
# 1. Backend
cd backend
cp .env.example .env        # then fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev                 # http://localhost:4000

# 2. Frontend (in another terminal)
cd frontend
cp .env.example .env        # add VITE_FIREBASE_API_KEY for Google sign-in
npm install
npm run dev                 # http://localhost:5173
```

In development the frontend proxies `/api` and `/uploads` to the backend, so no CORS setup is needed.
For production, build with `npm run build` and set `VITE_API_URL` to the API origin, and set `CLIENT_ORIGIN` on the backend to the site's origin.

## Admin accounts

```bash
cd backend
# One-time: copy accounts from the old "admins" collection into "users" with role=admin
npm run migrate:admins              # dry run, shows what would change
npm run migrate:admins -- --apply   # writes the changes

# Create an admin (or reset an existing account's password and make it admin).
# The password is typed in the terminal, hidden.
npm run create-admin -- newadmin@example.com "Admin Name"

# Remove admin rights, or delete the account entirely (asks for confirmation;
# refuses to remove the last admin)
npm run remove-admin -- old@example.com
npm run remove-admin -- old@example.com --delete

# Promote / demote an existing account without changing its password
npm run make-admin -- someone@example.com
npm run make-admin -- someone@example.com --revoke
```

## API overview

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/google` | public (returns `{ token, user }` incl. `role`) |
| GET | `/api/auth/me` | signed in |
| PUT/DELETE | `/api/users/me`, PUT `/api/users/me/password`, GET `/api/users/me/scores` | signed in |
| GET | `/api/items`, `/api/items/:id`, `/api/items/recent-pdfs` | public (MCQ answers hidden unless admin) |
| POST | `/api/items/:id/submit` | signed in (graded on the server) |
| POST/PUT/DELETE | `/api/items`, `/api/items/:id` | admin |
| GET/POST/DELETE | `/api/favorites`, `/api/favorites/:paperId` | signed in |
| GET | `/api/admin/statistics` | admin |
