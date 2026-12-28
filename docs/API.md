# API reference

Base URL: `http://localhost:5000/api`. Requests and responses are JSON.

Routes marked 🔒 need the header `Authorization: Bearer <token>`, using the token from login.

## Response format

```json
{ "success": true, "message": "Task created", "data": { "task": {} } }
```

```json
{ "success": false, "message": "Title is required", "errors": [{ "field": "title", "message": "Title is required" }] }
```

| Status | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Invalid input; `errors` lists the fields |
| 401 | Missing, invalid or expired token, or wrong login details |
| 404 | Not found, or the task belongs to another user |
| 409 | Email already registered |
| 429 | Too many attempts |
| 500 | Unexpected server error |
| 503 | Password-reset email is not configured |

## Authentication

| Method | Path | Body |
|---|---|---|
| POST | `/auth/register` | `name`, `email`, `password` (8+ characters), `confirm_password` |
| POST | `/auth/login` | `email`, `password`; returns `data.token` and `data.user` |
| GET 🔒 | `/auth/profile` | – |
| POST | `/auth/forgot-password` | `email` |
| POST | `/auth/reset-password` | `token`, `password`, `confirm_password` |

## Tasks

| Method | Path | Purpose |
|---|---|---|
| POST 🔒 | `/tasks` | Create a task |
| GET 🔒 | `/tasks` | List your tasks |
| GET 🔒 | `/tasks/summary?today=YYYY-MM-DD` | Dashboard totals and upcoming deadlines |
| GET 🔒 | `/tasks/:id` | Get one task |
| PUT 🔒 | `/tasks/:id` | Update a task; send only the fields to change |
| DELETE 🔒 | `/tasks/:id` | Delete a task |

### Task fields

| Field | Rules |
|---|---|
| `title` | Required, up to 120 characters |
| `description` | Optional, up to 2000 characters |
| `priority` | `Low`, `Medium` (default) or `High` |
| `status` | `Pending` (default), `In Progress` or `Completed` |
| `due_date` | Required, `YYYY-MM-DD` |

`id`, `user_id`, `created_at` and `updated_at` are set by the server.

### List parameters

| Parameter | Values | Default |
|---|---|---|
| `search` | Part of the title, any letter case | – |
| `status`, `priority` | As above | – |
| `sort` | `created_at`, `due_date` | `created_at` |
| `order` | `asc`, `desc` | `desc` |
| `page` | From 1 | 1 |
| `limit` | 1–100 | 10 |

The response holds `data.tasks` and `data.pagination` (`page`, `limit`, `total`, `total_pages`).

## Health

`GET /health` answers 200 while the server is running.
