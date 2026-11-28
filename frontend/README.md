# Tasko Frontend

React + TypeScript + Vite client for the Tasko FastAPI backend (`../backend`).

## Requirements

- Node.js 22 (see `.nvmrc`; Vite 8 does not run on Node 16/18) — `nvm use`
- The backend running on `http://localhost:8000` (`uvicorn app.main:app --reload` in `backend/`)

## Getting started

```bash
nvm use
npm install
cp .env.example .env.local   # optional; defaults work for local development
npm run dev                  # http://localhost:5173
```

| Script            | Purpose                                 |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Dev server with HMR                     |
| `npm run build`   | Type-check (`tsc -b`) + production build |
| `npm run lint`    | ESLint                                  |
| `npm run preview` | Serve `dist/` locally                   |

## Configuration

Copy `.env.example` to `.env`. There are no defaults in code; `npm run dev` and
`npm run build` fail if the variable is missing or invalid.

| Variable            | Example                     | Notes |
| ------------------- | --------------------------- | ----- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Absolute backend API URL the browser calls directly. Inlined at build time — never put secrets here. |

The browser calls the backend directly, so the backend must allow this app's
origin in `CORS_ALLOWED_ORIGINS` (`backend/.env`), e.g. `http://localhost:5173`
locally and your real frontend domain in production.

## Structure

```
src/
  app/          App root (providers + router)
  routes/       Route tree, guards, path builders, not-found/error pages
  layouts/      AppShell (topbar + sidebar) and AuthLayout
  features/     Screens and their state, by domain (auth, workspaces, projects, tickets)
  components/   Reusable UI: ui/ (design system), navigation/, workspaces/, projects/, tickets/
  services/     Axios client, error normalization, one service per API resource
  hooks/        useAsync (fetch + abort + reload), useDocumentTitle
  types/        API request/response types mirroring backend Pydantic schemas
  utils/        Formatting and form helpers
  styles/       Design tokens (CSS variables) and global styles
```

Data flows down the route tree: `WorkspacesProvider` loads the user's workspaces,
`WorkspaceLayout` resolves the workspace and loads its members and projects, and
`ProjectLayout` resolves the project and loads its tickets and members. Pages read
these through `useWorkspaces()`, `useWorkspace()` and `useProject()`.

## Backend API gaps

These features are intentionally not faked in the UI:

- **Ticket statuses** are workspace-wide and start empty: a workspace Admin must add some
  (Workspace overview → Ticket statuses) before tickets can be created. Statuses can't be
  edited, reordered or deleted yet (no API).
- **No ticket numbers** (e.g. `WEB-12`): tickets show a short ID derived from their UUID.
- **No single-resource GETs** for workspaces, projects or tickets; they are resolved from list endpoints.
- **No `/me` endpoint or refresh token**: the session (30-minute JWT) is stored after login and ends when it expires.
- **Membership management** needs a user UUID (there is no user search), so members are listed but not added from the UI.
