# Sweety — Blood glucose tracker

Sweety is a personal glucose log built with React, Express and PostgreSQL. Choose a date to record a fasting reading and one reading after each meal. The dashboard shows the four slots, daily statistics and a paginated history.

![Dashboard showing three recorded slots and one available slot](screenshots/dashboard.png)

[Register](screenshots/register.png) · [Sign in](screenshots/login.png) · [Validation](screenshots/validation.png) · [Edit a reading](screenshots/edit.png) · [Daily report](screenshots/daily.png) · [Monthly trend](screenshots/monthly.png) · [Mobile view](screenshots/mobile.png)

## Quick start with Docker

Use Docker Desktop with Linux containers and Docker Compose. The examples use PowerShell. Run commands from the repository root.

~~~powershell
git clone https://github.com/souravshaw2020/sweety-glucose-tracker.git
Set-Location sweety-glucose-tracker
Copy-Item .env.example .env
~~~

Set POSTGRES_PASSWORD to a random hexadecimal password, JWT_SECRET to a separate random secret of at least 32 characters and DEMO_PASSWORD to a local demo password. Generate two independent values with PowerShell:

~~~powershell
1..2 | ForEach-Object { [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N') }
~~~

~~~powershell
docker compose up --build -d
docker compose run --rm seed
docker compose ps -a
~~~

Open [Sweety](http://localhost:8080). Nginx serves React and forwards /api to Express. The migration service exits with code 0 after applying the schema. PostgreSQL data persists in a named volume. Use `docker compose down` to stop the stack.

## Local setup without Docker

Install Node.js 24, npm and PostgreSQL 18. Clone the repository as above and open its root. Create the two empty databases once. If psql is outside PATH, use the PostgreSQL bin directory or run the CREATE DATABASE statements in pgAdmin.

~~~powershell
psql -U postgres -d postgres -c "CREATE DATABASE sweety_db"
psql -U postgres -d postgres -c "CREATE DATABASE sweety_test_db"
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
~~~

Configure the following values before running the application. Keep all real environment files private.

| File | Settings |
| --- | --- |
| server/.env | Set DATABASE_URL for sweety_db, JWT_SECRET and DEMO_PASSWORD. Leave PORT=5000 and CLIENT_URL=http://localhost:5173. |
| client/.env | VITE_API_BASE_URL=http://localhost:5000/api |
| server/.env.test | Use a separate database named sweety_test_db, NODE_ENV=test and a separate JWT_SECRET. See below. |

A local database URL has the form `postgresql://postgres:PASSWORD@localhost:5432/sweety_db?schema=public`. URL-encode special characters in the password. Generate a JWT secret with `node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"`.

~~~powershell
npm ci
npm run install:all
npm run db:setup
npm run dev
~~~

The setup command generates Prisma Client, applies committed migrations and seeds sample data. Open [the client](http://localhost:5173) or [API health](http://localhost:5000/api/health). To run the services separately, use `npm run dev:server` and `npm run dev:client` in separate terminals. The server uses server/prisma7.config.ts. To create a new migration during development, run `npx prisma migrate dev --config prisma7.config.ts` from server.

## Demo walkthrough

Sign in with **demo@sweety.example** and the DEMO_PASSWORD you set for the chosen setup. Use at least eight characters and at most 72 UTF-8 bytes. The sample data is synthetic.

1. On a fresh seed, today has three readings. Enter 601 after dinner to see the range error, then save 120.
2. Edit the new reading and check the average. Delete it and verify that the slot becomes available again.
3. Open Reports and compare Daily, Month-to-date and Previous month. Choose a date before the sample period to see the empty state.

To seed again, use `npm run seed` locally or `docker compose run --rm seed` in Docker. Existing slots are preserved. Deleted sample slots may be filled again. Use a dedicated demo email.

## Tests and builds

For local testing, install the dependencies above and run `npm run db:generate`. Create server/.env.test from server/.env.example and replace its settings with test values such as these:

~~~dotenv
NODE_ENV=test
PORT=5001
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_test_db?schema=public
JWT_SECRET=REPLACE_WITH_AN_INDEPENDENT_RANDOM_TEST_SECRET
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
COOKIE_SECURE=false
~~~

Replace both placeholders. The backend runner checks the database name and applies migrations. Use a disposable local test database. Frontend tests mock API calls and can run without PostgreSQL.

| Root command | Purpose |
| --- | --- |
| npm run test:backend | Jest and Supertest against PostgreSQL |
| npm run test:frontend | Vitest, JSDOM and React Testing Library |
| npm test | Both test suites |
| npm run coverage | Backend and frontend coverage reports |
| npm run lint | Frontend ESLint |
| npm run build | Generate Prisma Client and build React |
| npm run check | Lint, test and build |

## API reference

All paths below use the /api prefix. Register or sign in to receive an HTTP-only cookie. Include credentials on subsequent requests. Send JSON for POST and PUT, including an empty object for logout.

| Method | Path | Input or result |
| --- | --- | --- |
| POST | /auth/register | name, email and password. Creates the session. |
| POST | /auth/login | email and password |
| GET | /auth/me | Current user |
| POST | /auth/logout | Clears the browser cookie |
| GET | /readings?page=1&limit=20 | Paginated history. Optional date filter. Maximum limit 100. |
| POST | /readings | Create a reading, returns 201 |
| GET | /readings/:id | Fetch an owned reading |
| PUT | /readings/:id | Replace date, slot and value |
| DELETE | /readings/:id | Delete an owned reading |
| GET | /reports/daily | Daily statistics and individual slots |
| GET | /reports/mtd | Month-to-date statistics |
| GET | /reports/monthly | Previous calendar month |
| GET | /reports/summary | All three reports |
| GET | /reports/trend | Daily aggregates for period=mtd or period=monthly |

Example reading body:

~~~json
{"date":"2026-10-15","slot":"MORNING_FASTING","value":95}
~~~

Slots are MORNING_FASTING, AFTER_BREAKFAST, AFTER_LUNCH and AFTER_DINNER. The value must be a whole number from 40 to 600 mg/dl. Future dates are rejected. A database uniqueness constraint on user, date and slot prevents duplicates even under concurrent submissions.

Errors include a message. Invalid input returns 400, missing authentication 401, missing or inaccessible records 404 and duplicate or full-day conflicts 409. Requests for another patient's records use the same 404 response as missing records.

## Reports

Append `?date=2026-10-15` to a report endpoint or omit the date to use today.

| Report | Inclusive period for 15 October 2026 |
| --- | --- |
| Daily | 15 October |
| Month-to-date | 1–15 October |
| Monthly | 1–30 September |

Each reading has equal weight. The average is rounded to one decimal place. Empty periods return a count of zero and null statistics. Missing dates appear as gaps in the chart.

![Previous month report with glucose trend](screenshots/monthly.png)

## Notes

- The client assumes Asia/Kolkata. Keep APP_TIMEZONE aligned with it. Calendar dates are stored as PostgreSQL DATE values.
- On a full day, the four-reading limit takes precedence over a slot conflict. Editing the existing reading remains possible.
- This assignment uses bcrypt password hashes and signed JWT cookies. Logout clears the cookie. A copied token remains valid until expiry.
- With more time I would add server-side session revocation, login rate limits, per-user time zones and more browser tests. Before handling real patient information, I would also review privacy, backups, access logging and HTTPS deployment.
