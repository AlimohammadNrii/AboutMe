import { Router } from 'express';
import { db } from '../db.js';
import { requireUser } from '../auth.js';

const router = Router();

router.get('/products', async (req, res) => {
  const { category, style, q, minPrice, maxPrice, brand, material, sort, featured } = req.query as Record<
    string,
    string | undefined
  >;
  const where: Record<string, unknown> = { active: true };
  if (category && category !== 'ALL') where.category = category;
  if (style && style !== 'ALL') where.style = style;
  if (brand && brand !== 'ALL') where.brand = brand;
  if (material && material !== 'ALL') where.material = { contains: material };
  if (featured === 'true') where.featured = true;
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { nameFa: { contains: q } },
      { brand: { contains: q } },
      { tags: { contains: q } },
      { code: { contains: q.toUpperCase() } },
    ];
  }
  if (minPrice || maxPrice) {
    where.price = {
      ...(minPrice ? { gte: Number(minPrice) } : {}),
      ...(maxPrice ? { lte: Number(maxPrice) } : {}),
    };
  }
  const orderBy =
    sort === 'price-asc'
      ? { price: 'asc' as const }
      : sort === 'price-desc'
        ? { price: 'desc' as const }
        : sort === 'name'
          ? { name: 'asc' as const }
          : { featured: 'desc' as const };
  const products = await db.product.findMany({ where, orderBy, take: 400 });
  const brands = await db.product.findMany({ distinct: ['brand'], select: { brand: true } });
  res.json({ products, brands: brands.map((b) => b.brand).sort() });
});

router.get('/products/:id', async (req, res) => {
  const product = await db.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: 'NOT_FOUND' });
  const related = await db.product.findMany({
    where: { category: product.category, id: { not: product.id }, active: true },
    take: 4,
  });
  res.json({ product, related });
});

router.get('/materials', async (_req, res) => {
  const materials = await db.material.findMany({ where: { active: true } });
  res.json({ materials });
});

router.get('/favorites', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const favorites = await db.favorite.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  const ids = favorites.map((f) => f.productId);
  const products = await db.product.findMany({ where: { id: { in: ids } } });
  res.json({ favorites, products });
});

router.post('/favorites/:productId', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const productId = req.params.productId;
  const existing = await db.favorite.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });
  if (existing) {
    await db.favorite.delete({ where: { id: existing.id } });
    return res.json({ favorited: false });
  }
  await db.favorite.create({ data: { userId: user.id, productId } });
  res.json({ favorited: true });
});

router.get('/cart', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const items = await db.cartItem.findMany({ where: { userId: user.id } });
  const products = await db.product.findMany({ where: { id: { in: items.map((i) => i.productId) } } });
  res.json({
    items: items.map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) ?? null })),
  });
});

router.post('/cart/:productId', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const qty = Number(req.body?.qty) || 1;
  const item = await db.cartItem.upsert({
    where: { userId_productId: { userId: user.id, productId: req.params.productId } },
    create: { userId: user.id, productId: req.params.productId, qty },
    update: { qty: { increment: qty } },
  });
  res.json({ item });
});

router.delete('/cart/:productId', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  await db.cartItem.deleteMany({ where: { userId: user.id, productId: req.params.productId } });
  res.json({ ok: true });
});

/** No payment provider is connected, so a cart becomes a quote request, not a fake checkout. */
router.post('/orders', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const items = await db.cartItem.findMany({ where: { userId: user.id } });
  if (!items.length) return res.status(400).json({ error: 'CART_EMPTY' });
  const products = await db.product.findMany({ where: { id: { in: items.map((i) => i.productId) } } });
  const total = items.reduce((sum, i) => {
    const product = products.find((p) => p.id === i.productId);
    return sum + (product?.price ?? 0) * i.qty;
  }, 0);
  const order = await db.order.create({
    data: {
      userId: user.id,
      total,
      note: typeof req.body?.note === 'string' ? req.body.note : null,
      status: 'QUOTE_REQUESTED',
      items: {
        create: items.map((i) => {
          const product = products.find((p) => p.id === i.productId);
          return {
            productId: i.productId,
            name: product?.name ?? i.productId,
            price: product?.price ?? 0,
            qty: i.qty,
          };
        }),
      },
    },
    include: { items: true },
  });
  await db.cartItem.deleteMany({ where: { userId: user.id } });
  const staff = await db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN', 'PROJECT_MANAGER'] } } });
  await db.notification.createMany({
    data: staff.map((s) => ({
      userId: s.id,
      title: 'New quote request',
      body: `${user.name} requested a quote for ${items.length} item(s).`,
    })),
  });
  res.json({ order });
});

router.get('/orders', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { items: true },
  });
  res.json({ orders });
});

export default router;
