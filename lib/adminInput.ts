import type { NewsItem, Project, ProjectSpec, Service } from './types';
import { slugify } from './utils';

export type ProjectInput = Omit<Project, 'id' | 'created_at' | 'updated_at'>;
export type ServiceInput = Omit<Service, 'id'>;
export type NewsInput = Omit<NewsItem, 'id' | 'created_at'>;

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

function str(value: unknown, max = 5000): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function parseProjectInput(body: unknown): Result<ProjectInput> {
  const b = obj(body);
  const title = str(b.title, 200);
  if (!title) return { ok: false, error: 'عنوان پروژه الزامی است.' };

  const slug = slugify(str(b.slug, 200) || title);
  if (!slug) return { ok: false, error: 'نشانی (اسلاگ) پروژه نامعتبر است.' };

  const gallery = Array.isArray(b.gallery)
    ? b.gallery
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 30)
    : [];

  const specs: ProjectSpec[] = Array.isArray(b.specs)
    ? b.specs
        .map((item) => obj(item))
        .map((item) => ({ label: str(item.label, 120), value: str(item.value, 300) }))
        .filter((item) => item.label && item.value)
        .slice(0, 30)
    : [];

  const sortOrder = Number(b.sort_order);

  return {
    ok: true,
    data: {
      slug,
      title,
      category: str(b.category, 120),
      location: str(b.location, 200),
      status: str(b.status, 120),
      year: str(b.year, 40),
      area: str(b.area, 80),
      description: str(b.description, 5000),
      concept: str(b.concept, 12000),
      cover_image: str(b.cover_image, 500),
      gallery,
      specs,
      featured: Boolean(b.featured),
      published: b.published === undefined ? true : Boolean(b.published),
      sort_order: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0,
    },
  };
}

export function parseServiceInput(body: unknown): Result<ServiceInput> {
  const b = obj(body);
  const title = str(b.title, 200);
  if (!title) return { ok: false, error: 'عنوان خدمت الزامی است.' };
  const sortOrder = Number(b.sort_order);
  return {
    ok: true,
    data: {
      title,
      description: str(b.description, 3000),
      icon: str(b.icon, 40) || 'design',
      sort_order: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0,
    },
  };
}

export function parseNewsInput(body: unknown): Result<NewsInput> {
  const b = obj(body);
  const title = str(b.title, 300);
  if (!title) return { ok: false, error: 'عنوان مقاله الزامی است.' };

  const slug = slugify(str(b.slug, 200) || title);
  if (!slug) return { ok: false, error: 'نشانی (اسلاگ) مقاله نامعتبر است.' };

  const rawDate = str(b.published_at, 40);
  const publishedAt = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : null;

  return {
    ok: true,
    data: {
      slug,
      title,
      excerpt: str(b.excerpt, 600),
      body: str(b.body, 40000),
      cover_image: str(b.cover_image, 500),
      published_at: publishedAt,
    },
  };
}
