import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import multer from 'multer';
import { db } from '../db.js';
import { requireUser } from '../auth.js';
import { jparse } from './projects.js';

const router = Router();

router.post('/contact', async (req, res) => {
  const { name, email, phone, subject, message } = req.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string')
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const request = await db.contactRequest.create({
    data: {
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      phone: typeof phone === 'string' ? phone.slice(0, 40) : null,
      subject: typeof subject === 'string' ? subject.slice(0, 160) : 'General enquiry',
      message: message.slice(0, 4000),
    },
  });
  const staff = await db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } });
  await db.notification.createMany({
    data: staff.map((s) => ({
      userId: s.id,
      title: 'New contact request',
      body: `${name} — ${request.subject}`,
    })),
  });
  res.json({ ok: true, id: request.id });
});

router.post('/consultations', async (req, res) => {
  const b = req.body ?? {};
  if (typeof b.name !== 'string' || typeof b.email !== 'string')
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const consultation = await db.consultation.create({
    data: {
      userId: req.user?.id ?? null,
      name: b.name.slice(0, 120),
      email: b.email.slice(0, 160),
      phone: typeof b.phone === 'string' ? b.phone.slice(0, 40) : null,
      service: typeof b.service === 'string' ? b.service : 'residential-interior-design',
      preferredDate: typeof b.preferredDate === 'string' ? b.preferredDate : '',
      preferredTime: typeof b.preferredTime === 'string' ? b.preferredTime : '',
      message: typeof b.message === 'string' ? b.message.slice(0, 4000) : null,
      images: JSON.stringify(Array.isArray(b.images) ? b.images.slice(0, 6) : []),
    },
  });
  const staff = await db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN', 'PROJECT_MANAGER'] } } });
  await db.notification.createMany({
    data: staff.map((s) => ({
      userId: s.id,
      title: 'New consultation request',
      body: `${b.name} — ${consultation.service}`,
    })),
  });
  res.json({ ok: true, id: consultation.id });
});

router.get('/consultations', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const items = await db.consultation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items: items.map((i) => ({ ...i, images: jparse<string[]>(i.images, []) })) });
});

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 8) || '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /image\/(jpeg|png|webp)|application\/pdf/.test(file.mimetype);
    if (ok) cb(null, true);
    else cb(new Error('UNSUPPORTED_FILE_TYPE'));
  },
});

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'NO_FILE' });
  res.json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname, size: req.file.size });
});

/** Public read-only view of a shared project. */
router.get('/share/:token', async (req, res) => {
  const project = await db.project.findUnique({
    where: { shareToken: req.params.token },
    include: {
      rooms: { orderBy: { order: 'asc' } },
      placements: true,
      user: { select: { name: true } },
    },
  });
  if (!project || !project.shareEnabled) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json({
    project: {
      id: project.id,
      name: project.name,
      propertyType: project.propertyType,
      totalArea: project.totalArea,
      style: project.style,
      unit: project.unit,
      owner: project.user.name,
      updatedAt: project.updatedAt,
      rooms: project.rooms.map((r) => ({
        ...r,
        points: jparse<number[][]>(r.points, []),
        doors: jparse<unknown[]>(r.doors, []),
        windows: jparse<unknown[]>(r.windows, []),
        lighting: jparse<Record<string, unknown>>(r.lighting, {}),
      })),
      placements: project.placements.map((p) => ({ ...p, config: jparse<Record<string, unknown>>(p.config, {}) })),
    },
  });
});

export default router;
