import type { MetadataRoute } from 'next';
import { listNews, listProjects } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const [projects, news] = await Promise.all([listProjects(), listNews()]);

  const staticPaths = ['', '/about', '/projects', '/services', '/news', '/contact'];

  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path}`,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1 : 0.7,
    })),
    ...projects.map((project) => ({
      url: `${base}/projects/${encodeURIComponent(project.slug)}`,
      lastModified: new Date(project.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...news.map((item) => ({
      url: `${base}/news/${encodeURIComponent(item.slug)}`,
      lastModified: item.published_at ? new Date(item.published_at) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ];
}
