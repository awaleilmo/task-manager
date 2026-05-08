# Task Manager

Fullstack Task Management System built with **Node.js + Express** (backend) and **Vue 3 + Vite** (frontend).

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | Vue 3, Vite, Pinia, Vue Router, Axios, Tailwind, VueQuill |
| Backend   | Node.js, Express, JWT, bcryptjs                |
| Database  | MongoDB + Mongoose                              |
| Auth      | JWT Bearer Token + bcrypt password hashing      |

## Features

- **Authentication** — Register, Login, Logout with JWT tokens
- **Task CRUD** — Create, Read, Update, Delete tasks with rich text (Quill editor)
- **Live Search** — Search tasks by title in real-time with debounce
- **Status Filtering** — Filter by all / pending / in-progress / done
- **Infinite Scroll** — Tasks load automatically as you scroll
- **Quick Status Update** — Change status directly from task card dropdown
- **Pagination** — Server-side pagination (20 items per page)
- **Protected Routes** — Task pages require valid JWT
- **Responsive UI** — Works on desktop and mobile
- **Swagger Docs** — API documentation at `/api/docs` (Basic Auth protected)

---

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DB_URL and JWT_SECRET

npm install
npm run dev
```

Backend runs on **http://localhost:3000**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173** (proxies `/api` to backend)

### 3. Seed Test Data (Optional)

```bash
cd backend
npm run seed
```

Creates a test user and 100 sample tasks.

| Credential | Value |
|-----------|-------|
| Email     | `test@example.com` |
| Password  | `password` |

---

## Project Structure

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route handlers (auth, tasks)
│   │   ├── middleware/     # Auth verification, error handler
│   │   ├── models/         # Mongoose schemas (User, Task)
│   │   ├── routes/         # Express routers
│   │   ├── app.js          # Entry point
│   │   └── swagger.js      # Swagger/OpenAPI spec
│   ├── tests/              # Jest tests (auth, tasks)
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── render.yaml         # Render/Railway deployment
│   ├── seed.js             # Data seeder
│   ├── jest.config.js
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios API wrappers
│   │   ├── components/      # TaskCard, TaskModal, ConfirmDialog
│   │   ├── composables/     # useDebounce, useInfiniteScroll
│   │   ├── layouts/        # Main layout with navbar
│   │   ├── pages/          # Login, Register, TaskListPage
│   │   ├── router/         # Vue Router with auth guards
│   │   ├── stores/         # Pinia stores (auth, tasks)
│   │   ├── App.vue
│   │   └── main.js
│   ├── vercel.json         # Vercel deployment
│   ├── Dockerfile
│   ├── nginx.conf          # SPA fallback + API proxy
│   ├── package.json
│   └── README.md
│
├── docker-compose.yml      # Run all services with Docker
└── README.md
```

---

## API Endpoints

### Authentication

| Method | Endpoint             | Description      |
|--------|---------------------|------------------|
| POST   | `/api/auth/register` | Create new user  |
| POST   | `/api/auth/login`   | Login & get JWT  |

### Tasks (requires `Authorization: Bearer <token>`)

| Method | Endpoint                      | Description                  |
|--------|------------------------------|------------------------------|
| GET    | `/api/tasks`                  | List tasks (paginated)       |
| GET    | `/api/tasks?status=pending`   | Filter by status             |
| GET    | `/api/tasks?search=report`    | Full-text search on title    |
| GET    | `/api/tasks?page=2&limit=20` | Pagination                   |
| POST   | `/api/tasks`                 | Create new task              |
| PUT    | `/api/tasks/:id`              | Update a task                |
| DELETE | `/api/tasks/:id`              | Delete a task                |

### Health Check

| Method | Endpoint    | Description          |
|--------|-------------|----------------------|
| GET    | `/api/health` | API health status   |

---

## Environment Variables

### Backend (.env)

```env
PORT=3000
JWT_SECRET=your_secret_key_here
DB_URL=mongodb://localhost:27017/taskmanager
SWAGGER_USER=admin
SWAGGER_PASSWORD=change_this_password
```

---

## Docker

Run all services (MongoDB + Backend + Frontend) with one command:

```bash
docker-compose up --build
```

| Service   | URL                          |
|-----------|------------------------------|
| Frontend  | http://localhost:5173         |
| Backend   | http://localhost:3000        |
| API Docs  | http://localhost:3000/api/docs |
| MongoDB   | localhost:27017              |

---

## Testing

```bash
cd backend
JWT_SECRET=test-secret npm test
```

---

## Deployment

### Backend — Render / Railway

Create a new Web Service from your repository. Set environment variables:

- `PORT=3000`
- `JWT_SECRET=...`
- `DB_URL=mongodb+srv://...` (use MongoDB Atlas)
- `SWAGGER_USER=...`
- `SWAGGER_PASSWORD=...`

Health check path: `/api/health`

### Frontend — Vercel

Connect your repository and set:

- `VITE_API_URL=https://your-backend-url.onrender.com`

Vercel rewrites `/api/*` to the backend automatically.