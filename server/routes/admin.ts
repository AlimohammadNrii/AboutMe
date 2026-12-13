import { Router } from 'express';
import { db } from '../db.js';
import { isStaff, requireAdmin, requireStaff } from '../auth.js';

const router = Router();

router.get('/overview', async (req, res) => {
  const staff = requireStaff(req, res);
  if (!staff) return;
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);
  const [
    users,
    newUsers,
    projects,
    activeProjects,
    consultations,
    newConsultations,
    orders,
    pendingOrders,
    contacts,
    products,
    revenue,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: since } } }),
    db.project.count(),
    db.project.count({ where: { updatedAt: { gte: since } } }),
    db.consultation.count(),
    db.consultation.count({ where: { status: 'NEW' } }),
    db.order.count(),
    db.order.count({ where: { status: 'QUOTE_REQUESTED' } }),
    db.contactRequest.count({ where: { status: 'NEW' } }),
    db.product.count(),
    db.order.aggregate({ _sum: { total: true }, where: { status: { in: ['CONFIRMED', 'FULFILLED'] } } }),
  ]);
  const recentProjects = await db.project.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 6,
    include: { user: { select: { name: true, email: true } }, _count: { select: { rooms: true } } },
  });
  const recentLeads = await db.consultation.findMany({ orderBy: { createdAt: 'desc' }, take: 6 });
  res.json({
    metrics: {
      users,
      newUsers,
      projects,
      activeProjects,
      consultations,
      newConsultations,
      orders,
      pendingOrders,
      contacts,
      products,
      revenue: revenue._sum.total ?? 0,
    },
    recentProjects,
    recentLeads,
  });
});

router.get('/customers', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { projects: true, consultations: true, orders: true } },
      projects: { orderBy: { updatedAt: 'desc' }, take: 3, select: { id: true, name: true, updatedAt: true } },
    },
  });
  res.json({ users });
});

router.patch('/customers/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const target = await db.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: 'NOT_FOUND' });
  const role = req.body?.role;
  const allowed = ['SUPER_ADMIN', 'ADMIN', 'DESIGNER', 'PROJECT_MANAGER', 'CUSTOMER'];
  const data: Record<string, string> = {};
  if (typeof role === 'string' && allowed.includes(role)) {
    if (['ADMIN', 'SUPER_ADMIN'].includes(role) && user.role !== 'SUPER_ADMIN')
      return res.status(403).json({ error: 'ONLY_SUPER_ADMIN' });
    data.role = role;
  }
  if (typeof req.body?.name === 'string') data.name = req.body.name.slice(0, 80);
  const updated = await db.user.update({ where: { id: target.id }, data });
  res.json({ user: { id: updated.id, name: updated.name, role: updated.role } });
});

router.get('/team', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const team = await db.user.findMany({
    where: { role: { in: ['SUPER_ADMIN', 'ADMIN', 'DESIGNER', 'PROJECT_MANAGER'] } },
    select: { id: true, name: true, email: true, role: true },
  });
  res.json({ team });
});

router.get('/projects', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const projects = await db.project.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { rooms: true, placements: true } },
    },
  });
  res.json({ projects });
});

router.patch('/projects/:id', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  const data: Record<string, unknown> = {};
  if (typeof req.body?.status === 'string') data.status = req.body.status;
  if (typeof req.body?.notes === 'string') data.notes = req.body.notes;
  if (typeof req.body?.designerId === 'string' || req.body?.designerId === null)
    data.designerId = req.body.designerId;
  const updated = await db.project.update({ where: { id: project.id }, data });
  res.json({ project: updated });
});

router.get('/products', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const products = await db.product.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ products });
});

const productFields = [
  'name', 'nameFa', 'category', 'subcategory', 'brand', 'brandFa', 'description', 'descriptionFa',
  'material', 'materialFa', 'style', 'code', 'availability', 'procedural',
];

router.post('/products', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const b = req.body ?? {};
  if (typeof b.name !== 'string' || typeof b.code !== 'string')
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const data: Record<string, unknown> = { id: `p-${Date.now().toString(36)}` };
  for (const f of productFields) if (typeof b[f] === 'string') data[f] = b[f];
  data.price = Number(b.price) || 0;
  data.width = Number(b.width) || 100;
  data.height = Number(b.height) || 80;
  data.depth = Number(b.depth) || 80;
  data.colors = JSON.stringify(Array.isArray(b.colors) ? b.colors : ['#D9CBB6']);
  data.tags = JSON.stringify(Array.isArray(b.tags) ? b.tags : []);
  data.name = b.name;
  data.nameFa = typeof b.nameFa === 'string' && b.nameFa ? b.nameFa : b.name;
  data.description = typeof b.description === 'string' ? b.description : `${b.name}.`;
  data.descriptionFa = typeof b.descriptionFa === 'string' ? b.descriptionFa : `${b.name}.`;
  data.procedural = typeof b.procedural === 'string' ? b.procedural : 'box';
  try {
    const product = await db.product.create({ data: data as never });
    res.json({ product });
  } catch {
    res.status(409).json({ error: 'CODE_TAKEN' });
  }
});

router.patch('/products/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const b = req.body ?? {};
  const data: Record<string, unknown> = {};
  for (const f of productFields) if (typeof b[f] === 'string') data[f] = b[f];
  for (const f of ['price', 'width', 'height', 'depth']) if (b[f] !== undefined) data[f] = Number(b[f]);
  if (typeof b.active === 'boolean') data.active = b.active;
  if (typeof b.featured === 'boolean') data.featured = b.featured;
  if (Array.isArray(b.colors)) data.colors = JSON.stringify(b.colors);
  const product = await db.product.update({ where: { id: req.params.id }, data });
  res.json({ product });
});

router.delete('/products/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  await db.product.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

const CONTENT_MODELS = {
  portfolio: db.portfolioProject,
  testimonials: db.testimonial,
  faqs: db.faq,
  posts: db.blogPost,
} as const;

router.get('/content/:type', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const model = CONTENT_MODELS[req.params.type as keyof typeof CONTENT_MODELS];
  if (!model) return res.status(400).json({ error: 'UNKNOWN_TYPE' });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = await (model as any).findMany({ orderBy: { id: 'desc' } });
  res.json({ items });
});

router.post('/content/:type', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const model = CONTENT_MODELS[req.params.type as keyof typeof CONTENT_MODELS];
  if (!model) return res.status(400).json({ error: 'UNKNOWN_TYPE' });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const item = await (model as any).create({ data: req.body ?? {} });
  res.json({ item });
});

router.patch('/content/:type/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const model = CONTENT_MODELS[req.params.type as keyof typeof CONTENT_MODELS];
  if (!model) return res.status(400).json({ error: 'UNKNOWN_TYPE' });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const item = await (model as any).update({ where: { id: req.params.id }, data: req.body ?? {} });
  res.json({ item });
});

router.delete('/content/:type/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const model = CONTENT_MODELS[req.params.type as keyof typeof CONTENT_MODELS];
  if (!model) return res.status(400).json({ error: 'UNKNOWN_TYPE' });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (model as any).delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.get('/leads', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const [consultations, contacts] = await Promise.all([
    db.consultation.findMany({ orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }),
    db.contactRequest.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);
  res.json({ consultations, contacts });
});

router.patch('/leads/consultations/:id', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const data: Record<string, unknown> = {};
  for (const f of ['status', 'assignedTo', 'preferredDate', 'preferredTime']) {
    if (typeof req.body?.[f] === 'string') data[f] = req.body[f];
  }
  const item = await db.consultation.update({ where: { id: req.params.id }, data });
  res.json({ item });
});

router.patch('/leads/contacts/:id', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const item = await db.contactRequest.update({
    where: { id: req.params.id },
    data: { status: typeof req.body?.status === 'string' ? req.body.status : 'READ' },
  });
  res.json({ item });
});

router.get('/orders', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const orders = await db.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
  res.json({ orders });
});

router.patch('/orders/:id', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  const order = await db.order.update({
    where: { id: req.params.id },
    data: { status: typeof req.body?.status === 'string' ? req.body.status : 'CONFIRMED' },
  });
  res.json({ order });
});

router.get('/settings', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const settings = await db.siteSetting.findMany();
  const packages = await db.servicePackage.findMany({ orderBy: { order: 'asc' } });
  res.json({ settings, packages });
});

router.put('/settings', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const entries = Object.entries(req.body ?? {}) as [string, unknown][];
  for (const [key, value] of entries) {
    if (key === 'packages') continue;
    await db.siteSetting.upsert({
      where: { key },
      create: { key, value: String(value) },
      update: { value: String(value) },
    });
  }
  res.json({ ok: true });
});

router.patch('/packages/:id', async (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const data: Record<string, unknown> = {};
  if (req.body?.price !== undefined) data.price = req.body.price === null ? null : Number(req.body.price);
  if (typeof req.body?.active === 'boolean') data.active = req.body.active;
  const pkg = await db.servicePackage.update({ where: { id: req.params.id }, data });
  res.json({ package: pkg });
});

router.get('/roles', async (req, res) => {
  const user = requireStaff(req, res);
  if (!user) return;
  res.json({ roles: ['SUPER_ADMIN', 'ADMIN', 'DESIGNER', 'PROJECT_MANAGER', 'CUSTOMER'], isStaff: isStaff(user.role) });
});

export default router;
