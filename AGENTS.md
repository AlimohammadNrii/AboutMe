# AGENTS.md — گروه ساختمانی مهندس صحیح‌النسب

## Stack

- **Next.js 15 (App Router) + React 19 + TypeScript**, plain CSS (no Tailwind). Design tokens live in `app/globals.css`; section styles in `styles/home.css`, `styles/pages.css`, `styles/admin.css`.
- **PostgreSQL** through `pg` (no ORM). Schema and first-run seed are created automatically on first DB access (`lib/db.ts` → `init()`), so there is no separate migration step.
- **Font**: Estedad variable (`app/fonts/Estedad-Variable.woff2`, from `aminabedi68/Estedad` v8.5) loaded with `next/font/local`. Never apply `letter-spacing` to Persian text.
- Entire UI is RTL (`<html lang="fa" dir="rtl">`); all visible copy is Persian.

## Running

```bash
docker compose -f docker-compose.base44.yml up -d --build
# web: http://localhost:3000  (next dev, bind-mounted source, polling enabled)
docker compose -f docker-compose.base44.yml exec -T web npx tsc --noEmit
```

- Dependencies install on container start (`npm install`) into the `node_modules` volume. `package-lock.json` is committed — keep it in sync when changing `package.json`.
- DB state lives in the `db_data` volume; uploaded admin images live in the `uploads` volume mounted at `/data/uploads` (`UPLOAD_DIR`).
- Seed runs **once** (`app_meta.seeded`). Deleting all projects will not re-seed them.

## Content & admin

- Homepage content is one JSON document per section in `site_content` (keys match `SiteContent` in `lib/types.ts`; defaults in `lib/defaults.ts`; editor schema in `lib/contentSchema.ts`). `getContent()` merges stored values over defaults, so new fields added to defaults appear automatically.
- Admin panel: `/admin` (protected by `middleware.ts`). Login is a single password (`ADMIN_PASSWORD` secret); session cookie is HMAC-signed with `AUTH_SECRET`. Both are Base44 secrets in `/run/base44/app.env` — the generated development values only unblock local use, replace `ADMIN_PASSWORD` with the real password you want.
- Uploads: `POST /api/admin/upload` (admin only, images ≤ 8 MB) → `/media/<file>`, served by `app/media/[...path]/route.ts`.
- Seed statistics, contact details and sample projects are clearly labelled placeholders; edit them from the dashboard.
- Public pages use `export const dynamic = 'force-dynamic'` so dashboard edits show immediately without a rebuild.

## Sandbox / preview notes

- `next.config.mjs` adds `allowedDevOrigins` **only** when `BASE44_PREVIEW_MODE === '1'` (built from `BASE44_PUBLIC_HOST_SUFFIX` and `BASE44_SANDBOX_HOST_DOMAIN`, passed through compose). With the flag unset the list is empty and Next behaves normally.
- Do **not** add a root `app/loading.tsx`: a route-level Suspense boundary commits HTTP 200 before `notFound()` runs, so missing project/news slugs would stop returning 404. Page transitions are handled by `app/(site)/template.tsx` (`.page-enter`) plus the hero entrance animations.
- `notFound()` is called in both `generateMetadata` and the page for `[slug]` routes so missing items return a real 404.
- If an edit to a dynamic route doesn't seem to apply in the dev server, restart the web service: `docker compose -f docker-compose.base44.yml restart web`.
- `next dev` writes `next-env.d.ts` (gitignored) and may touch `.next/`; neither is tracked.
