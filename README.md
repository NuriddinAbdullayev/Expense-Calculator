# Expense Tracker

A personal finance dashboard for recording income and expenses, organizing spending into categories, and reviewing cash flow over time. Each account sees only its own records.

## Features

- Register and sign in with email and password.
- Record, edit, list, and delete income and expenses.
- Create and manage personal expense categories (for example, transport or groceries).
- View a dashboard with balance, totals, transaction counts, and recent activity.
- Review total income and spending, spending by category, the highest spending category, and monthly cash flow.
- Browse and filter expenses by category and date.
- Explore the REST API through Swagger UI.

## Technology

- **Frontend:** React, TypeScript, Vite, React Router, TanStack Query, Axios, Tailwind CSS, and Chart.js.
- **Backend:** NestJS, TypeScript, Passport JWT, bcrypt, class-validator, and Swagger.
- **Data:** PostgreSQL accessed through Prisma ORM and versioned SQL migrations.

## How it is structured

`frontend/` is a single-page React application. Pages use API helpers and React Query hooks to load or mutate data; Axios attaches the saved JWT as a bearer token. `backend/` is a REST API organized into NestJS modules for authentication, users, categories, incomes, expenses, dashboard, and statistics. Controllers handle HTTP requests, services contain the application and query logic, and Prisma maps those queries to PostgreSQL.

The `User` model owns income, expense, and category records. Protected controllers take the user ID from the verified JWT and pass it to their services, which scope data access to that account. Passwords are hashed with bcrypt before storage. The API validates request DTOs globally and exposes Swagger at `/api`.

## Run locally

Requirements: Node.js, npm, and a PostgreSQL database.

1. Create a PostgreSQL database and set the backend environment variables below. Do not commit real secrets.
2. Install and start the backend:

   ```sh
   cd backend
   npm ci
   npx prisma migrate deploy
   npx prisma generate
   npm run start:dev
   ```

   The API listens on `http://localhost:3000`; Swagger UI is at `http://localhost:3000/api`.

3. In another terminal, install and start the frontend:

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend defaults to the local API URL; set `VITE_API_URL` if the API runs elsewhere.

### Environment variables

Set these in your shell or deployment platform. `backend/.env.example` and `frontend/.env.example` list the names and local defaults; copy them to `.env` files for local work and fill in real values.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Backend / Prisma | PostgreSQL connection string. |
| `JWT_SECRET` | Backend | Long, random secret used to sign and verify access tokens. |
| `PORT` | Backend | HTTP port; defaults to `3000`. |
| `CORS_ORIGIN` | Backend | Comma-separated allowed frontend origins; defaults to `http://localhost:5173`. |
| `VITE_API_URL` | Frontend | Public base URL of the backend API; defaults to `http://localhost:3000`. |

Vite embeds `VITE_*` values in the browser build, so they must not contain secrets. The API secret and database URL belong only in the backend environment.

## API overview

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login` |
| Categories | `/categories` (create, list, get, update, delete) |
| Income | `/incomes` (create, list, get, update, delete) |
| Expenses | `/expenses` (create, list/filter, get, update, delete) |
| Dashboard | `GET /dashboard` |
| Statistics | `GET /statistics/summary`, `/statistics/category`, `/statistics/monthly` |

All routes other than registration and login require `Authorization: Bearer <token>`. See Swagger UI at `/api` for request and response schemas.

## Build and deploy

Deploy the frontend and API as separate services, and use a managed PostgreSQL database. Configure the variables above in each service. Set `VITE_API_URL` to the deployed API origin, and set `CORS_ORIGIN` to the deployed frontend origin. Apply checked-in database migrations with `npx prisma migrate deploy` before serving traffic. Build the frontend with `npm run build` in `frontend/`; build the API with `npm run build` in `backend/`, then start it with `npm run start:prod`.

This repository does not include hosting-provider configuration, automated deployment, production observability, or a production security review. Before a public launch, verify the production environment and allowed origins, use a strong JWT secret and HTTPS, and review operational needs such as backups and monitoring.

## Interview walkthrough

> “I built a full-stack personal expense tracker. A user signs in, records income and categorized expenses, and gets a dashboard and charts showing balance, monthly cash flow, and category totals. The React client talks to a NestJS REST API. Nest modules separate each domain; services use Prisma to query PostgreSQL. JWT authentication protects personal data, bcrypt hashes passwords, DTO validation rejects malformed input. I used React Query for server-state fetching and cache updates, and Swagger to make the API explorable.”

### Typical request flow

1. The user logs in; the API checks the bcrypt hash and returns a signed JWT.
2. The frontend stores the token in `localStorage`; Axios adds it to protected API requests.
3. A NestJS JWT guard verifies the token and supplies the authenticated user ID.
4. The controller calls its service with that ID; Prisma reads or writes only records belonging to that user.
5. React Query refreshes the affected views, and the statistics endpoints aggregate records for the charts.

### Tradeoffs and current limitations to know

- The JWT is stored in browser `localStorage`, so production hardening should consider an HttpOnly cookie or a carefully assessed XSS threat model.
- Amounts are stored as whole units (`Decimal(12, 0)`); there is no currency selection or fractional amount support.
- Statistics currently load a user's records and aggregate them in application code; database aggregation and pagination would be preferable as data grows.
- The summary screens aggregate all available records. Monthly chart data is grouped by the transaction date; there is no custom date-range selector in the statistics API.
- Tests exist as a starting point, but the project needs broader coverage of auth, account isolation, CRUD behavior, and aggregation before relying on it for production.

## Scripts

Run commands from the matching `frontend/` or `backend/` directory.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server (frontend). |
| `npm run build` | Type-check and build the frontend; compile the NestJS backend. |
| `npm run lint` | Run ESLint. |
| `npm run start:dev` | Start NestJS in watch mode (backend). |
| `npm run start:prod` | Start the compiled NestJS API (backend). |
| `npm test` / `npm run test:e2e` | Run backend unit / end-to-end tests. |

