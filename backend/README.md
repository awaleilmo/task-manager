# Task Manager API

Node.js + Express REST API with MongoDB (Mongoose).

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

Server starts at **http://localhost:3000**

API docs (Basic Auth protected) at **http://localhost:3000/api/docs**

---

## Commands

| Command         | Description                          |
|-----------------|--------------------------------------|
| `npm run dev`   | Start dev server with hot-reload      |
| `npm start`     | Start production server              |
| `npm test`      | Run Jest tests (set `JWT_SECRET`)    |
| `npm run seed`  | Seed test user + 100 sample tasks    |

---

## Seed Test Data

```bash
npm run seed
```

Creates a test user and 100 sample tasks. Idempotent — safe to run multiple times (clears and re-inserts tasks each run).

### Test User Credentials

| Field    | Value                |
|----------|----------------------|
| Name     | `test user`          |
| Email    | `test@example.com`  |
| Password | `password`           |

---

## API Endpoints

### Authentication

| Method | Endpoint             | Description       |
|--------|---------------------|-------------------|
| POST   | `/api/auth/register` | Create new user   |
| POST   | `/api/auth/login`   | Login & get JWT   |

### Tasks — requires `Authorization: Bearer <token>`

| Method | Endpoint                              | Description             |
|--------|--------------------------------------|-------------------------|
| GET    | `/api/tasks`                          | List tasks (paginated)  |
| GET    | `/api/tasks?status=pending`           | Filter by status        |
| GET    | `/api/tasks?search=report`            | Full-text search        |
| GET    | `/api/tasks?page=2&limit=20`         | Pagination              |
| POST   | `/api/tasks`                          | Create task             |
| PUT    | `/api/tasks/:id`                      | Update task             |
| DELETE | `/api/tasks/:id`                      | Delete task             |

### Health Check

| Method | Endpoint     | Description       |
|--------|-------------|-------------------|
| GET    | `/api/health` | Server health     |

---

## Environment Variables (.env)

```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
DB_URL=mongodb://localhost:27017/taskmanager
SWAGGER_USER=admin
SWAGGER_PASSWORD=change_this_password
```

---

## Docker

```bash
docker-compose up --build
```

All services (MongoDB, backend, frontend) start together. Backend port `3000`, frontend port `5173`.

---

## Testing

```bash
JWT_SECRET=test-secret npm test
```

Requires MongoDB Memory Server (automatically downloaded on first run). All 16 tests cover auth (register, login, password hashing) and task CRUD (create, list, update, delete, authorization).

---

## Deployment

Works with Render, Railway, or any Node.js hosting.

**Required environment variables:**
- `PORT` — Server port
- `JWT_SECRET` — JWT signing secret
- `DB_URL` — MongoDB connection string (use Atlas for production)
- `SWAGGER_USER` — Swagger docs username
- `SWAGGER_PASSWORD` — Swagger docs password

Health check endpoint: `GET /api/health`