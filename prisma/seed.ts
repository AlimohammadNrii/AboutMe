import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PRODUCTS } from '../src/data/catalog.js';
import { MATERIALS } from '../src/data/materials.js';
import { PORTFOLIO, TESTIMONIALS, FAQS, BLOG, PACKAGES } from '../src/data/site.js';

const db = new PrismaClient();

const json = (v: unknown) => JSON.stringify(v);

async function seedCatalog() {
  for (const p of PRODUCTS) {
    const data = {
      name: p.name,
      nameFa: p.nameFa,
      category: p.category,
      subcategory: p.subcategory,
      brand: p.brand,
      brandFa: p.brandFa,
      description: p.description,
      descriptionFa: p.descriptionFa,
      price: p.price,
      currency: p.currency,
      width: p.width,
      height: p.height,
      depth: p.depth,
      material: p.material,
      materialFa: p.materialFa,
      colors: p.colors,
      style: p.style,
      code: p.code,
      availability: p.availability,
      procedural: p.procedural,
      tags: p.tags,
      featured: p.featured,
      active: p.active,
    };
    await db.product.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
  }

  for (const m of MATERIALS) {
    const data = {
      name: m.name,
      nameFa: m.nameFa,
      category: m.category,
      kind: m.kind,
      color: m.color,
      secondary: m.secondary ?? null,
      texture: m.texture,
      roughness: m.roughness,
      metalness: m.metalness,
      pricePerSqm: m.pricePerSqm,
      style: m.style,
      active: true,
    };
    await db.material.upsert({ where: { id: m.id }, create: { id: m.id, ...data }, update: data });
  }
}

async function seedContent() {
  for (const [index, item] of PORTFOLIO.entries()) {
    const data = {
      slug: item.slug,
      title: item.title,
      titleFa: item.titleFa,
      subtitle: item.subtitle,
      subtitleFa: item.subtitleFa,
      category: item.category,
      style: item.style,
      propertyType: item.propertyType,
      area: item.area,
      location: item.location,
      locationFa: item.locationFa,
      year: item.year,
      description: item.description,
      descriptionFa: item.descriptionFa,
      images: json(item.images),
      materials: json(item.materials),
      furniture: json(item.furniture),
      roomDimensions: json(item.roomDimensions),
      featured: item.featured,
      order: index,
    };
    await db.portfolioProject.upsert({ where: { id: item.id }, create: { id: item.id, ...data }, update: data });
  }

  for (const [index, t] of TESTIMONIALS.entries()) {
    const id = `t-${index + 1}`;
    const data = {
      name: t.name,
      nameFa: t.nameFa,
      role: t.role,
      roleFa: t.roleFa,
      quote: t.quote,
      quoteFa: t.quoteFa,
      rating: t.rating,
      order: index,
    };
    await db.testimonial.upsert({ where: { id }, create: { id, ...data }, update: data });
  }

  for (const [index, f] of FAQS.entries()) {
    const id = `faq-${index + 1}`;
    const data = {
      question: f.q,
      questionFa: f.qFa,
      answer: f.a,
      answerFa: f.aFa,
      order: index,
      category: 'GENERAL',
    };
    await db.faq.upsert({ where: { id }, create: { id, ...data }, update: data });
  }

  for (const [index, post] of BLOG.entries()) {
    const id = `post-${index + 1}`;
    const data = {
      slug: post.slug,
      title: post.title,
      titleFa: post.titleFa,
      excerpt: post.excerpt,
      excerptFa: post.excerptFa,
      body: post.body,
      bodyFa: post.bodyFa,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - index * 86400000 * 12),
    };
    await db.blogPost.upsert({ where: { id }, create: { id, ...data }, update: data });
  }

  for (const [index, pkg] of PACKAGES.entries()) {
    const data = {
      name: pkg.name,
      nameFa: pkg.nameFa,
      price: null,
      currency: 'EUR',
      billing: 'PER_PROJECT',
      features: json(pkg.features),
      featuresFa: json(pkg.featuresFa),
      popular: pkg.popular,
      order: index,
      active: true,
    };
    await db.servicePackage.upsert({ where: { id: pkg.id }, create: { id: pkg.id, ...data }, update: data });
  }

  const settings: Record<string, string> = {
    company_name: 'NOURI DESIGN STUDIO',
    company_email: 'studio@nouridesign.com',
    company_phone: '+49 30 5557 8120',
    company_address: 'Linienstraße 118, 10115 Berlin, Germany',
    default_locale: 'fa',
    currency: 'EUR',
    vat_rate: '19',
    booking_hours: '09:00,10:30,12:00,14:00,15:30,17:00',
    notification_email: 'studio@nouridesign.com',
  };
  for (const [key, value] of Object.entries(settings)) {
    await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
  }
}

async function seedUsers() {
  const users = [
    {
      id: 'user-admin',
      email: 'admin@nouri.studio',
      name: 'Kian Nouri',
      role: 'SUPER_ADMIN',
      password: 'NouriAdmin2026!',
    },
    {
      id: 'user-designer',
      email: 'designer@nouri.studio',
      name: 'Marlene Voss',
      role: 'DESIGNER',
      password: 'NouriDesign2026!',
    },
    {
      id: 'user-manager',
      email: 'manager@nouri.studio',
      name: 'Navid Sharif',
      role: 'PROJECT_MANAGER',
      password: 'NouriManager2026!',
    },
    {
      id: 'user-client',
      email: 'client@nouri.studio',
      name: 'Elena Hartmann',
      role: 'CUSTOMER',
      password: 'NouriClient2026!',
    },
  ];
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await db.user.upsert({
      where: { email: u.email },
      create: {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash,
        profile: { create: { city: 'Berlin', country: 'Germany', phone: '+49 170 000 0000' } },
      },
      update: { role: u.role },
    });
  }
}

type P = { id: string; x: number; z: number; rot?: number; y?: number; config?: Record<string, unknown>; label?: string };

const dims = (id: string) => {
  const p = PRODUCTS.find((x) => x.id === id);
  return p ? { width: p.width / 100, height: p.height / 100, depth: p.depth / 100, kind: p.procedural, name: p.name } : null;
};

async function seedDemoProject() {
  const existing = await db.project.findUnique({ where: { id: 'demo-studio' } });
  if (existing) return;

  const project = await db.project.create({
    data: {
      id: 'demo-studio',
      userId: 'user-client',
      name: 'Modern Warm Studio Apartment',
      propertyType: 'studio',
      totalArea: 36,
      floors: 1,
      unit: 'm',
      style: 'modern-warm',
      country: 'Germany',
      city: 'Berlin',
      description:
        'A 6 × 6 m studio organised into living, sleeping, dining, storage and kitchenette zones with a warm minimalist palette.',
      status: 'IN_REVIEW',
      cover: 'studio',
      designerId: 'user-designer',
      levels: { create: { name: 'Ground floor', level: 0, height: 2.75 } },
    },
  });

  const floor = await db.floor.findFirst({ where: { projectId: project.id } });
  const lighting = json({ daylight: 0.85, warmth: 2700, night: false, lamps: true });

  const roomDefs = [
    { id: 'demo-living', name: 'Living area', type: 'living', w: 3.2, d: 3.2, ox: 0, oz: 0 },
    { id: 'demo-sleeping', name: 'Sleeping area', type: 'master-bedroom', w: 2.8, d: 2.8, ox: 3.2, oz: 0 },
    { id: 'demo-kitchen', name: 'Kitchenette', type: 'kitchen-open', w: 2.8, d: 2.4, ox: 3.2, oz: 2.8 },
    { id: 'demo-dining', name: 'Dining area', type: 'dining', w: 2.4, d: 2.0, ox: 0, oz: 3.2 },
    { id: 'demo-storage', name: 'Storage', type: 'storage', w: 1.2, d: 1.2, ox: 2.4, oz: 3.2 },
  ];

  const placementsByRoom: Record<string, P[]> = {
    'demo-living': [
      { id: 'pl-1', x: 1.6, z: 0.55, rot: 0, y: 0 },
      { id: 'pl-2', x: 1.6, z: 1.75, rot: 0 },
      { id: 'pl-3', x: 1.6, z: 1.6, rot: 0, y: 0.005 },
      { id: 'pl-4', x: 1.6, z: 3.02, rot: Math.PI },
      { id: 'pl-5', x: 1.6, z: 3.0, rot: Math.PI, y: 1.08, config: { mount: 'wall', mountHeight: 1.08 } },
      { id: 'pl-6', x: 0.35, z: 2.85, rot: 0 },
      { id: 'pl-7', x: 2.9, z: 0.4, rot: 0 },
      { id: 'pl-8', x: 1.6, z: 1.6, rot: 0, y: 2.6 },
      { id: 'pl-9', x: 0.3, z: 0.3, rot: 0, y: 0.45 },
    ],
    'demo-sleeping': [
      { id: 'pl-10', x: 1.3, z: 1.3, rot: 0 },
      { id: 'pl-11', x: 0.3, z: 0.3, rot: 0 },
      { id: 'pl-12', x: 2.45, z: 1.4, rot: -Math.PI / 2 },
      { id: 'pl-13', x: 0.35, z: 2.45, rot: 0 },
      { id: 'pl-14', x: 1.4, z: 1.3, rot: 0, y: 2.6 },
    ],
    'demo-kitchen': [
      { id: 'pl-15', x: 0.4, z: 0.32, rot: 0 },
      { id: 'pl-16', x: 1.05, z: 0.32, rot: 0 },
      { id: 'pl-17', x: 0.72, z: 0.32, rot: 0, y: 0.9 },
      { id: 'pl-18', x: 2.3, z: 0.45, rot: Math.PI },
      { id: 'pl-19', x: 0.72, z: 1.15, rot: 0, y: 2.25 },
    ],
    'demo-dining': [
      { id: 'pl-20', x: 1.2, z: 1.0, rot: 0 },
      { id: 'pl-21', x: 1.2, z: 0.18, rot: 0 },
      { id: 'pl-22', x: 1.2, z: 1.82, rot: Math.PI },
      { id: 'pl-23', x: 0.18, z: 1.0, rot: Math.PI / 2 },
      { id: 'pl-24', x: 2.22, z: 1.0, rot: -Math.PI / 2 },
      { id: 'pl-25', x: 1.2, z: 1.0, rot: 0, y: 2.3 },
    ],
    'demo-storage': [
      { id: 'pl-26', x: 0.6, z: 0.22, rot: 0 },
      { id: 'pl-27', x: 0.95, z: 0.95, rot: 0 },
    ],
  };

  const productIdsByRoom: Record<string, string[]> = {
    'demo-living': [
      'sofa-aria-3',
      'coffee-mora',
      'rug-sena-wool',
      'tv-console-haven',
      'tv-vela-65',
      'plant-fiddle',
      'floor-lamp-arc',
      'ceiling-nova',
      'art-nouri-abstract',
    ],
    'demo-sleeping': ['bed-sera-queen', 'nightstand-haven', 'wardrobe-linea', 'plant-olive', 'pendant-halo'],
    'demo-kitchen': ['cabinet-base-linea', 'cabinet-base-linea', 'sink-aqua', 'fridge-nouri', 'pendant-halo'],
    'demo-dining': ['dining-orbis-round', 'chair-nima-dining', 'chair-nima-dining', 'chair-nima-dining', 'chair-nima-dining', 'pendant-halo'],
    'demo-storage': ['pantry-linea', 'pantry-linea'],
  };

  for (const def of roomDefs) {
    const room = await db.room.create({
      data: {
        id: def.id,
        projectId: project.id,
        floorId: floor?.id ?? null,
        name: def.name,
        type: def.type,
        shape: 'RECT',
        width: def.w,
        depth: def.d,
        height: 2.75,
        wallThickness: 0.12,
        points: json([
          [0, 0],
          [def.w, 0],
          [def.w, def.d],
          [0, def.d],
        ]),
        doors: json([{ id: `${def.id}-door`, edge: 3, offset: 0.4, width: 0.9, height: 2.1, swing: 'in' }]),
        windows: json(
          def.type === 'storage'
            ? []
            : [{ id: `${def.id}-win`, edge: 0, offset: 0.5, width: 1.4, height: 1.4, sill: 0.9 }],
        ),
        floorMaterial: def.type === 'kitchen-open' ? 'ceramic-sand' : 'oak-natural',
        wallMaterial: 'paint-ivory',
        wallColor: '#EFE7DA',
        ceilingColor: '#F5F1E9',
        lighting,
        ox: def.ox,
        oz: def.oz,
      },
    });

    const ids = productIdsByRoom[def.id] ?? [];
    const points = placementsByRoom[def.id] ?? [];
    for (const [index, placement] of points.entries()) {
      const productId = ids[index];
      const d = productId ? dims(productId) : null;
      if (!d) continue;
      await db.placement.create({
        data: {
          id: placement.id,
          projectId: project.id,
          roomId: room.id,
          productId,
          kind: d.kind,
          label: d.name,
          x: placement.x,
          y: placement.y ?? 0,
          z: placement.z,
          rotation: placement.rot ?? 0,
          scale: 1,
          width: d.width,
          height: d.height,
          depth: d.depth,
          color: null,
          material: null,
          config: json(placement.config ?? {}),
        },
      });
    }
  }

  await db.designVersion.create({
    data: {
      projectId: project.id,
      name: 'Initial concept',
      snapshot: json({ rooms: roomDefs, placements: [] }),
    },
  });

  await db.notification.create({
    data: {
      userId: 'user-client',
      title: 'Your studio apartment concept is ready',
      body: 'Modern Warm Studio Apartment is open for review in your dashboard.',
    },
  });

  await db.consultation.create({
    data: {
      userId: 'user-client',
      name: 'Elena Hartmann',
      email: 'client@nouri.studio',
      phone: '+49 170 000 0000',
      service: 'residential-interior-design',
      preferredDate: new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10),
      preferredTime: '10:30',
      message: 'Would like to review the studio apartment concept and discuss the kitchen joinery.',
      status: 'NEW',
    },
  });
}

async function main() {
  await seedCatalog();
  await seedContent();
  await seedUsers();
  await seedDemoProject();
  const counts = {
    products: await db.product.count(),
    materials: await db.material.count(),
    portfolio: await db.portfolioProject.count(),
    users: await db.user.count(),
    projects: await db.project.count(),
    rooms: await db.room.count(),
    placements: await db.placement.count(),
  };
  console.log('[seed] complete', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
