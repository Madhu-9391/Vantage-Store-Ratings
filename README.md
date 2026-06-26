# Vantage - Store Ratings Platform

A full-stack web app where members rate stores (1–5), store owners track their
average rating and reviewers, and a system administrator manages users and
stores from a single dashboard.

**Stack:** Express (Node.js) · MySQL + Sequelize · React (Vite)

---

## 1. Prerequisites

You need these installed locally:

- **Node.js 18+** — check with `node -v`
- **MySQL 8+** running locally (or reachable over a network) — check with `mysql --version`
- npm (comes with Node)

If you don't have MySQL yet:
- macOS: `brew install mysql && brew services start mysql`
- Windows: install from https://dev.mysql.com/downloads/installer/, or use XAMPP/WAMP if you already have one of those
- Linux: `sudo apt install mysql-server && sudo systemctl start mysql` (Debian/Ubuntu)

You should know the username/password for a MySQL user that can create databases. The defaults below (`root` / no password) work for most local installs, including XAMPP/MAMP.

---

## 2. Unzip and install

```bash
# from the folder you unzipped into
cd backend
npm install

cd ../frontend
npm install
```

This pulls every dependency from the public npm registry (express, sequelize, mysql2, react, vite, etc.) — nothing unusual, just normal `npm install`.

---

## 3. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Open `.env` and adjust if your local MySQL uses a different user/password/port. The defaults are:

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=store_ratings
DB_USER=root
DB_PASSWORD=
```

If your MySQL root user has a password set (common on fresh installs, or if you used `mysql_secure_installation`), put it in `DB_PASSWORD`.

You can leave `JWT_SECRET` as-is for local testing, but change it to a long random string for anything beyond your own machine.

The frontend needs no setup for local dev (Vite proxies `/api` to the backend automatically), but a `.env.example` is included in `frontend/` if you ever point it at a deployed backend URL.

---

## 4. Create the database and start the backend

```bash
# still inside backend/
npm run db:create   # creates the "store_ratings" database if it doesn't exist
npm run dev          # starts the API on http://localhost:5000 with auto-reload
```

On first boot the server automatically:
- connects to MySQL and creates all tables (`users`, `stores`, `ratings`)
- creates one default **System Administrator** account using the `ADMIN_*` values from your `.env`

You should see:
```
✔ Connected to MySQL.
✔ Database schema synchronized.
✔ Default admin account created: admin@storeratings.com
✔ Server running at http://localhost:5000
```

### Optional: load realistic demo data

In a second terminal:

```bash
cd backend
npm run seed
```

This adds 4 store owners (each with their own store), 5 normal users, 2 unowned stores, and a spread of ratings — useful for seeing the dashboards populated immediately. It's safe to re-run; it won't duplicate records.

The seed script prints login credentials when it finishes. In short:
- **Admin:** `admin@storeratings.com` / `Admin@1234` (or whatever you set in `.env`)
- **Any seeded store owner / normal user:** their email shown in the seed output / `Demo@1234`

---

## 5. Start the frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**. Sign up as a new member, or log in with one of the accounts above.

---

## 6. Using the app

| Role | What they can do |
|---|---|
| **System Administrator** | Dashboard of total users/stores/ratings · add users (any role) · add stores · browse & filter/sort users and stores · view full user detail (including a store owner's rating) |
| **Normal user** | Sign up · search stores by name/address · rate (1–5) · edit their own rating · change password |
| **Store Owner** | See everyone who rated their store · see their average rating · change password |

All tables support clicking a column header to sort; click again to reverse direction.

---

## 7. Project structure

```
backend/
  src/
    config/        Sequelize/MySQL connection
    models/         User, Store, Rating + associations
    controllers/    Business logic per resource
    routes/         Express routers (mounted under /api/*)
    middleware/      JWT auth, role guards, express-validator rules
    seed/           DB bootstrap + demo data scripts
    app.js          Express app (CORS, JSON, routes, error handling)
    server.js       Entry point: connects DB, syncs schema, starts listening

frontend/
  src/
    api/            Axios client with JWT attached automatically
    context/         Auth state (login/signup/logout) shared app-wide
    components/      Reusable UI: StarRating, DataTable, Modal, Button, AppShell…
    pages/          One file per route/screen
    styles/         Design tokens + shared page layout CSS
```

---

## 8. Troubleshooting

**"Could not connect to MySQL" / ECONNREFUSED**
MySQL isn't running, or the host/port/credentials in `backend/.env` don't match your local setup. Confirm with `mysql -u root -h localhost -p`.

**"Access denied for user 'root'@'localhost'"**
Your local MySQL root user has a password you haven't put in `.env`, or uses `auth_socket`/`caching_sha2_password` in a way the `mysql2` driver needs adjusting for. Easiest fix: in a `mysql` shell, run:
```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'yourpassword';
FLUSH PRIVILEGES;
```
then set `DB_PASSWORD=yourpassword` in `.env`.

**Frontend loads but API calls fail with CORS or network errors**
Make sure the backend is running on port 5000 (or update `CLIENT_ORIGIN` in `backend/.env` and the proxy target in `frontend/vite.config.js` if you changed the port).

**Port already in use**
Change `PORT` in `backend/.env`, and update the `target` in `frontend/vite.config.js` to match.

**Schema changes aren't picking up / weird foreign key errors after editing a model**
`sequelize.sync({ alter: true })` (used here for fast iteration without writing migrations) can occasionally get tangled on MySQL when foreign keys are involved. If you hit this, the cleanest fix is to drop and recreate the database:
```sql
DROP DATABASE store_ratings;
```
then re-run `npm run db:create && npm run dev` (and `npm run seed` if you want demo data back).

**I want to reset everything**
Same as above — drop the database and restart the server; the schema and default admin are recreated automatically.

---

## 9. A note on how this was built

I don't have internet or a live MySQL instance in my own sandbox, so I wasn't able to literally run `npm install` or click through the UI myself before handing this to you. What I did do:
- Wrote every backend and frontend file by hand against the exact spec in your PDF
- Syntax-checked every backend file with `node --check` and every frontend file by compiling it through esbuild
- Bundled the entire frontend dependency graph end-to-end to confirm every import resolves correctly (no missing files, no typo'd paths)
- Cross-referenced every API call in the frontend against the actual backend route table to confirm methods/paths match exactly
- Converted the project from PostgreSQL to MySQL by swapping the driver (`mysql2`), the dialect config, the `CREATE DATABASE` bootstrap script, and `Op.iLike` → `Op.like` (MySQL's default collation is already case-insensitive, so behavior is unchanged) — then re-swept the whole codebase for anything Postgres-specific I might have missed
- Traced the validation rules (name/email/address/password) through backend middleware, Sequelize model validators, and frontend forms to confirm all three layers agree

That's a high-confidence build, but it hasn't been exercised against a real running MySQL instance and browser — so when you run it, keep an eye out for anything I'd normally catch by clicking around, and let me know what you hit so I can fix it fast.
