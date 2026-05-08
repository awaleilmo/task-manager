# Task Manager — Frontend

Vue 3 SPA with Vite, Tailwind CSS, Pinia, Vue Router, and VueQuill.

## Quick Start

```bash
npm install
npm run dev
```

Dev server runs at **http://localhost:5173** and proxies `/api` requests to `http://localhost:3000`.

## Pages

| Route | Description                              |
|-------|------------------------------------------|
| `/login`    | Login page                                |
| `/register` | Registration page                         |
| `/`         | Task list (protected, requires auth)     |

## Features

- **Live Search** — Real-time task search with 300ms debounce
- **Infinite Scroll** — Tasks auto-load as you scroll down
- **Status Filtering** — Filter by All / Pending / In Progress / Done
- **Rich Text Editor** — Create and edit task descriptions with VueQuill (bold, italic, lists, headings)
- **Quick Status Update** — Change task status directly from the dropdown on each card
- **Delete Confirmation** — Safe delete with confirmation dialog
- **Responsive** — Works on desktop and mobile

## Tech Stack

- Vue 3 + Composition API
- Vite (build tool)
- Pinia (state management)
- Vue Router 4 (with auth guards)
- Axios (HTTP client with interceptors)
- Tailwind CSS + Typography plugin (styling)
- VueQuill — Rich text editor

## Scripts

| Command         | Description                        |
|-----------------|------------------------------------|
| `npm run dev`   | Start dev server with HMR          |
| `npm run build` | Production build to `dist/`        |
| `npm run preview` | Preview production build          |

## Vercel Deployment

Set environment variable `VITE_API_URL` to your backend URL (e.g. `https://your-backend.onrender.com`). Vercel rewrites `/api/*` to the backend automatically via `vercel.json`.