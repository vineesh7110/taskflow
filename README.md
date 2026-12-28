# TaskFlow – Task Management Application

A multi-user task manager. Users register, log in, and manage their own tasks from a dashboard with statistics, search, filters and deadline reminders.

**Stack:** React 19 (Vite) · Node.js + Express 5 · MongoDB (Mongoose) · JWT

**Live app:** https://vineesh-taskflow.vercel.app · **API:** https://vineesh-taskflow-api.onrender.com/api/health

The API runs on a free plan and sleeps when idle, so the first request can take up to a minute.

![Dashboard](docs/screenshots/03-dashboard.png)

## Features

- Registration and login with client-side and server-side validation
- Dashboard cards: total, pending, in progress and completed tasks
- Create, view, edit and delete tasks (with confirmation), and change the status directly in the table
- Search by title, filter by status and priority, sort by creation or due date
- Extras: pagination, priority indicators, dark mode, responsive layout, deadline reminders, dashboard charts, forgot password, Docker

## Run locally

Requires Node.js 20.19 or newer and MongoDB (a local server or a free [Atlas](https://www.mongodb.com/atlas) cluster).

**1. Backend** (http://localhost:5000)

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET
npm run db:init           # creates the collections and indexes
npm run dev
```

No MongoDB at hand? `npm run dev:memory` starts the API with a temporary in-memory database. It needs no `.env`, and its data is lost on exit.

**2. Frontend** (http://localhost:5173), in a second terminal

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Environment variables

| Backend | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | At least 32 random characters |
| `JWT_EXPIRES_IN` | no | Session length, default `1d` |
| `CLIENT_URL` | in production | Allowed frontend origins, comma separated. The first is used in reset links |
| `PORT`, `NODE_ENV` | no | Default `5000` and `development` |
| `BREVO_API_KEY`, `MAIL_FROM` | no | Send password-reset emails through [Brevo](https://www.brevo.com) |

| Frontend | Required | Description |
|---|---|---|
| `VITE_API_URL` | for builds | API base URL including `/api` |

Without the Brevo variables, development prints the reset link in the backend console, and production reports that password reset is unavailable.

### Tests

```bash
cd backend && npm test
```

The tests run against an in-memory MongoDB and cover authentication, validation, task operations and isolation between users.

### Docker

```bash
JWT_SECRET=<32 or more random characters> docker compose up --build
```

Then open http://localhost:8080.

## Project structure

```
backend/
  src/
    config/        environment validation, database connection
    controllers/   request handling
    middleware/    JWT authentication, validation, rate limits, errors
    models/        User and Task schemas with indexes
    routes/        endpoint definitions
    validators/    Zod schemas for request data
  scripts/         database initialisation, in-memory development server
  tests/
frontend/
  src/
    api/           HTTP client and endpoint functions
    components/    reusable interface parts
    context/       authentication and toast state
    hooks/         form handling, debouncing, page title
    pages/         one component per route
docs/              API reference, Postman collection, screenshots
```

## API and database

- [API reference](docs/API.md)
- [Postman collection](docs/TaskFlow.postman_collection.json)
- Schema: [User](backend/src/models/User.js) and [Task](backend/src/models/Task.js), created by `npm run db:init`

## Security

- Passwords are hashed with bcrypt (cost 12) and excluded from queries and responses.
- Every task query includes the logged-in user's id. Another user's task returns 404, the same as a task that does not exist.
- All input is validated with Zod. Unknown fields are dropped, so a client cannot set `user_id`.
- Login gives one message for a wrong password and an unknown email, and failed attempts are rate limited.
- Reset tokens are stored hashed, expire after 30 minutes and work once. A password change ends existing sessions.
- Unexpected errors are logged on the server; clients receive a generic message.

The JWT is kept in `localStorage` because the frontend and API are on different domains, where cross-site cookies are often blocked. The trade-off is exposure to XSS, which is limited by React's escaping, no use of raw HTML, and a short token lifetime.

## Deployment

1. **MongoDB Atlas:** create a free cluster and a database user, and allow Render's outbound IP ranges (listed under Connect on the Render service). Copy the connection string and add the database name `taskflow`.
2. **Render (backend):** New > Blueprint, then select this repository. [render.yaml](render.yaml) holds the settings. Enter `MONGODB_URI`, and set `CLIENT_URL` to the Vercel URL. To set it up by hand instead, create a Web Service with the root directory `backend`, build command `npm ci`, start command `npm start` and the same variables.
3. **Vercel (frontend):** import this repository, set the root directory to `frontend`, and add `VITE_API_URL=https://<render-service>.onrender.com/api`.
4. If the Vercel URL differs from what you entered in step 2, update `CLIENT_URL` on Render.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Registration validation](docs/screenshots/02-register-validation.png) |
| ![Create task](docs/screenshots/04-create-task.png) | ![Edit task](docs/screenshots/05-edit-task.png) |
| ![Delete confirmation](docs/screenshots/06-delete-confirmation.png) | ![Filters](docs/screenshots/07-filters.png) |
| ![Dark mode](docs/screenshots/08-dark-mode.png) | ![Mobile](docs/screenshots/09-mobile.png) |
