import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', async (_req, res) => {
  const [testimonials, faqs, portfolio, packages, posts, products] = await Promise.all([
    db.testimonial.findMany({ orderBy: { order: 'asc' } }),
    db.faq.findMany({ orderBy: { order: 'asc' } }),
    db.portfolioProject.findMany({ orderBy: { order: 'asc' } }),
    db.servicePackage.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
    db.blogPost.findMany({ where: { status: 'PUBLISHED' }, orderBy: { publishedAt: 'desc' } }),
    db.product.findMany({ where: { featured: true }, take: 8 }),
  ]);
  res.json({ testimonials, faqs, portfolio, packages, posts, products });
});

router.get('/portfolio/:slug', async (req, res) => {
  const project = await db.portfolioProject.findUnique({ where: { slug: req.params.slug } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  const related = await db.portfolioProject.findMany({
    where: { slug: { not: project.slug } },
    take: 3,
    orderBy: { order: 'asc' },
  });
  res.json({ project, related });
});

router.get('/posts/:slug', async (req, res) => {
  const post = await db.blogPost.findUnique({ where: { slug: req.params.slug } });
  if (!post) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json({ post });
});

export default router;
