import { Pool } from 'pg';
import { DEFAULT_CONTENT, DEFAULT_NEWS, DEFAULT_PROJECTS, DEFAULT_SERVICES } from './defaults';
import type {
  ContactMessage,
  ContentKey,
  NewsItem,
  Project,
  ProjectSpec,
  Service,
  SiteContent,
} from './types';

const globalForDb = globalThis as unknown as {
  __pgPool?: Pool;
  __dbReady?: Promise<void>;
};

export function getPool(): Pool {
  if (!globalForDb.__pgPool) {
    globalForDb.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
    });
  }
  return globalForDb.__pgPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  area TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  concept TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'design',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS news (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  published_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

async function seed(pool: Pool) {
  const meta = await pool.query("SELECT value FROM app_meta WHERE key = 'seeded'");
  if (meta.rowCount && meta.rowCount > 0) return;

  for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
    await pool.query(
      'INSERT INTO site_content (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING',
      [key, JSON.stringify(value)]
    );
  }

  for (const service of DEFAULT_SERVICES) {
    await pool.query(
      'INSERT INTO services (title, description, icon, sort_order) VALUES ($1, $2, $3, $4)',
      [service.title, service.description, service.icon, service.sort_order]
    );
  }

  for (const project of DEFAULT_PROJECTS) {
    await insertProjectRow(pool, project);
  }

  for (const item of DEFAULT_NEWS) {
    await pool.query(
      'INSERT INTO news (slug, title, excerpt, body, cover_image, published_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (slug) DO NOTHING',
      [item.slug, item.title, item.excerpt, item.body, item.cover_image, item.published_at]
    );
  }

  await pool.query("INSERT INTO app_meta (key, value) VALUES ('seeded', '1') ON CONFLICT (key) DO NOTHING");
}

async function init(): Promise<void> {
  const pool = getPool();
  await pool.query(SCHEMA);
  await seed(pool);
}

/** Returns the pool after the schema is ensured (once per process). */
export async function db(): Promise<Pool> {
  if (!globalForDb.__dbReady) {
    globalForDb.__dbReady = init().catch((err) => {
      globalForDb.__dbReady = undefined;
      throw err;
    });
  }
  await globalForDb.__dbReady;
  return getPool();
}

/* ----------------------------- Content ----------------------------- */

export async function getContent(): Promise<SiteContent> {
  const pool = await db();
  const { rows } = await pool.query<{ key: string; value: unknown }>('SELECT key, value FROM site_content');
  const content = structuredClone(DEFAULT_CONTENT) as unknown as Record<string, unknown>;
  for (const row of rows) {
    if (!(row.key in content)) continue;
    const base = content[row.key];
    const stored = row.value;
    if (base && typeof base === 'object' && !Array.isArray(base) && stored && typeof stored === 'object' && !Array.isArray(stored)) {
      content[row.key] = { ...(base as object), ...(stored as object) };
    } else {
      content[row.key] = stored;
    }
  }
  return content as unknown as SiteContent;
}

export async function saveContentSection(key: ContentKey, value: unknown): Promise<void> {
  const pool = await db();
  await pool.query(
    `INSERT INTO site_content (key, value, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
}

/* ----------------------------- Projects ----------------------------- */

function mapProject(row: Record<string, unknown>): Project {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category ?? ''),
    location: String(row.location ?? ''),
    status: String(row.status ?? ''),
    year: String(row.year ?? ''),
    area: String(row.area ?? ''),
    description: String(row.description ?? ''),
    concept: String(row.concept ?? ''),
    cover_image: String(row.cover_image ?? ''),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    specs: Array.isArray(row.specs) ? (row.specs as ProjectSpec[]) : [],
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: new Date(row.created_at as string).toISOString(),
    updated_at: new Date(row.updated_at as string).toISOString(),
  };
}

type ProjectInput = Omit<Project, 'id' | 'created_at' | 'updated_at'>;

async function insertProjectRow(pool: Pool, p: Partial<ProjectInput>) {
  await pool.query(
    `INSERT INTO projects (slug, title, category, location, status, year, area, description, concept, cover_image, gallery, specs, featured, published, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15)`,
    [
      p.slug, p.title, p.category ?? '', p.location ?? '', p.status ?? '', p.year ?? '', p.area ?? '',
      p.description ?? '', p.concept ?? '', p.cover_image ?? '', JSON.stringify(p.gallery ?? []),
      JSON.stringify(p.specs ?? []), p.featured ?? false, p.published ?? true, p.sort_order ?? 0,
    ]
  );
}

export async function listProjects(opts: { includeUnpublished?: boolean } = {}): Promise<Project[]> {
  const pool = await db();
  const where = opts.includeUnpublished ? '' : 'WHERE published = true';
  const { rows } = await pool.query(`SELECT * FROM projects ${where} ORDER BY featured DESC, sort_order ASC, id ASC`);
  return rows.map(mapProject);
}

export async function getProjectBySlug(slug: string, includeUnpublished = false): Promise<Project | null> {
  const pool = await db();
  const { rows } = await pool.query(
    `SELECT * FROM projects WHERE slug = $1 ${includeUnpublished ? '' : 'AND published = true'} LIMIT 1`,
    [slug]
  );
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function getProjectById(id: number): Promise<Project | null> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM projects WHERE id = $1 LIMIT 1', [id]);
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function createProject(p: ProjectInput): Promise<Project> {
  const pool = await db();
  const { rows } = await pool.query(
    `INSERT INTO projects (slug, title, category, location, status, year, area, description, concept, cover_image, gallery, specs, featured, published, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15) RETURNING *`,
    [
      p.slug, p.title, p.category, p.location, p.status, p.year, p.area, p.description, p.concept,
      p.cover_image, JSON.stringify(p.gallery), JSON.stringify(p.specs), p.featured, p.published, p.sort_order,
    ]
  );
  return mapProject(rows[0]);
}

export async function updateProject(id: number, p: ProjectInput): Promise<Project | null> {
  const pool = await db();
  const { rows } = await pool.query(
    `UPDATE projects SET slug=$2, title=$3, category=$4, location=$5, status=$6, year=$7, area=$8,
       description=$9, concept=$10, cover_image=$11, gallery=$12::jsonb, specs=$13::jsonb,
       featured=$14, published=$15, sort_order=$16, updated_at=now()
     WHERE id=$1 RETURNING *`,
    [
      id, p.slug, p.title, p.category, p.location, p.status, p.year, p.area, p.description, p.concept,
      p.cover_image, JSON.stringify(p.gallery), JSON.stringify(p.specs), p.featured, p.published, p.sort_order,
    ]
  );
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function deleteProject(id: number): Promise<boolean> {
  const pool = await db();
  const res = await pool.query('DELETE FROM projects WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ----------------------------- Services ----------------------------- */

function mapService(row: Record<string, unknown>): Service {
  return {
    id: Number(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    icon: String(row.icon ?? 'design'),
    sort_order: Number(row.sort_order ?? 0),
  };
}

export async function listServices(): Promise<Service[]> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM services ORDER BY sort_order ASC, id ASC');
  return rows.map(mapService);
}

export async function createService(s: Omit<Service, 'id'>): Promise<Service> {
  const pool = await db();
  const { rows } = await pool.query(
    'INSERT INTO services (title, description, icon, sort_order) VALUES ($1,$2,$3,$4) RETURNING *',
    [s.title, s.description, s.icon, s.sort_order]
  );
  return mapService(rows[0]);
}

export async function updateService(id: number, s: Omit<Service, 'id'>): Promise<Service | null> {
  const pool = await db();
  const { rows } = await pool.query(
    'UPDATE services SET title=$2, description=$3, icon=$4, sort_order=$5 WHERE id=$1 RETURNING *',
    [id, s.title, s.description, s.icon, s.sort_order]
  );
  return rows[0] ? mapService(rows[0]) : null;
}

export async function deleteService(id: number): Promise<boolean> {
  const pool = await db();
  const res = await pool.query('DELETE FROM services WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ------------------------------- News ------------------------------- */

function mapNews(row: Record<string, unknown>): NewsItem {
  const published = row.published_at ? new Date(row.published_at as string) : null;
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt ?? ''),
    body: String(row.body ?? ''),
    cover_image: String(row.cover_image ?? ''),
    published_at: published ? published.toISOString().slice(0, 10) : null,
    created_at: new Date(row.created_at as string).toISOString(),
  };
}

export async function listNews(): Promise<NewsItem[]> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM news ORDER BY published_at DESC NULLS LAST, id DESC');
  return rows.map(mapNews);
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM news WHERE slug = $1 LIMIT 1', [slug]);
  return rows[0] ? mapNews(rows[0]) : null;
}

export async function getNewsById(id: number): Promise<NewsItem | null> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM news WHERE id = $1 LIMIT 1', [id]);
  return rows[0] ? mapNews(rows[0]) : null;
}

type NewsInput = Omit<NewsItem, 'id' | 'created_at'>;

export async function createNews(n: NewsInput): Promise<NewsItem> {
  const pool = await db();
  const { rows } = await pool.query(
    'INSERT INTO news (slug, title, excerpt, body, cover_image, published_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [n.slug, n.title, n.excerpt, n.body, n.cover_image, n.published_at]
  );
  return mapNews(rows[0]);
}

export async function updateNews(id: number, n: NewsInput): Promise<NewsItem | null> {
  const pool = await db();
  const { rows } = await pool.query(
    'UPDATE news SET slug=$2, title=$3, excerpt=$4, body=$5, cover_image=$6, published_at=$7 WHERE id=$1 RETURNING *',
    [id, n.slug, n.title, n.excerpt, n.body, n.cover_image, n.published_at]
  );
  return rows[0] ? mapNews(rows[0]) : null;
}

export async function deleteNews(id: number): Promise<boolean> {
  const pool = await db();
  const res = await pool.query('DELETE FROM news WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ----------------------------- Messages ----------------------------- */

function mapMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    subject: String(row.subject ?? ''),
    body: String(row.body ?? ''),
    read: Boolean(row.read),
    created_at: new Date(row.created_at as string).toISOString(),
  };
}

export async function createMessage(m: { name: string; phone: string; subject: string; body: string }): Promise<ContactMessage> {
  const pool = await db();
  const { rows } = await pool.query(
    'INSERT INTO messages (name, phone, subject, body) VALUES ($1,$2,$3,$4) RETURNING *',
    [m.name, m.phone, m.subject, m.body]
  );
  return mapMessage(rows[0]);
}

export async function listMessages(): Promise<ContactMessage[]> {
  const pool = await db();
  const { rows } = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
  return rows.map(mapMessage);
}

export async function setMessageRead(id: number, read: boolean): Promise<boolean> {
  const pool = await db();
  const res = await pool.query('UPDATE messages SET read = $2 WHERE id = $1', [id, read]);
  return (res.rowCount ?? 0) > 0;
}

export async function deleteMessage(id: number): Promise<boolean> {
  const pool = await db();
  const res = await pool.query('DELETE FROM messages WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}
