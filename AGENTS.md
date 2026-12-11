# KODINO — project notes

Luxury architecture / real estate site for **KODINO** (Persian, RTL, dark editorial UI).

## Stack

- `web/` — Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + React Router.
- `api/` — Express (ESM, plain JS) + `pg` + Multer uploads. Served under `/api`.
- `db` — Postgres 16. Schema and seed run automatically on API boot (`api/src/schema.sql`, `api/src/seed.js`).

## Run locally

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

- Web entry point: <http://localhost:3000> (Vite dev server, proxies `/api` to the `api` service).
- Only port 3000 is published; the API is reachable through the Vite proxy (single-origin, so the admin session cookie works).

## Admin

- `/admin` — password-gated. On the very first visit the app asks you to *create* the admin password
  (stored as a scrypt hash in the `settings` table). It is not an environment secret, so no credential
  ships with the repo.
- Manage projects (create/edit/delete, gallery + image upload, publish status, featured flag),
  neighborhoods, and consultation requests.
- Uploaded files live in the `uploads` volume (`/data/uploads`) and are served from `/api/uploads/*`.

## Data notes

- Seed content (6 projects, 3 neighborhoods) is clearly labelled sample data. Prices and specs are
  placeholders and must be replaced with real listings before the site is used commercially.
- Contact details in `web/src/lib/content.ts` are placeholders.

## Conventions

- Design tokens live in `web/src/index.css` (`@theme`). Persian font: Estedad (self-hosted in `web/public/fonts`),
  Latin: Archivo.
- Images are local files in `web/public/images` (generated architectural photography).
- Motion respects `prefers-reduced-motion`.
