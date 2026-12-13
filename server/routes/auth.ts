import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import {
  clearSession,
  getUser,
  hashPassword,
  requireUser,
  setSession,
  verifyPassword,
} from '../auth.js';

const router = Router();

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(120),
});

router.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT', issues: parsed.error.issues });
  const email = parsed.data.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'EMAIL_TAKEN' });
  const user = await db.user.create({
    data: {
      email,
      name: parsed.data.name,
      passwordHash: await hashPassword(parsed.data.password),
      role: 'CUSTOMER',
      profile: { create: {} },
    },
  });
  await db.notification.create({
    data: {
      userId: user.id,
      title: 'Welcome to Nouri Design Studio',
      body: 'Your studio is ready. Start a project to design your first room.',
    },
  });
  setSession(res, user.id);
  res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const user = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  setSession(res, user.id);
  res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

router.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get('/me', async (req, res) => {
  const user = await getUser(req);
  if (!user) return res.json({ user: null });
  const profile = await db.userProfile.findUnique({ where: { userId: user.id } });
  res.json({ user: { ...user, profile } });
});

router.patch('/profile', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { name, avatarUrl, phone, company, city, country, bio } = req.body ?? {};
  const data: Record<string, string | null> = {};
  for (const [k, v] of Object.entries({ name, avatarUrl, phone, company, city, country, bio })) {
    if (typeof v === 'string') data[k] = v;
  }
  if (typeof name === 'string' && name.trim().length >= 2) {
    await db.user.update({ where: { id: user.id }, data: { name: name.trim() } });
  }
  if (typeof avatarUrl === 'string') {
    await db.user.update({ where: { id: user.id }, data: { avatarUrl } });
  }
  await db.userProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, phone, company, city, country, bio },
    update: { phone, company, city, country, bio },
  });
  res.json({ ok: true });
});

router.post('/change-password', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { current, next } = req.body ?? {};
  if (typeof current !== 'string' || typeof next !== 'string' || next.length < 8)
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const record = await db.user.findUnique({ where: { id: user.id } });
  if (!record || !(await verifyPassword(current, record.passwordHash)))
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  res.json({ ok: true });
});

/**
 * Password recovery. No mail provider is connected, so the reset link is
 * returned only in the sandbox preview and written to the notification feed
 * for staff. A production deployment would deliver it by email.
 */
router.post('/forgot', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase() : '';
  if (!email) return res.status(400).json({ error: 'INVALID_INPUT' });
  const user = await db.user.findUnique({ where: { email } });
  let resetUrl: string | undefined;
  if (user) {
    const token = crypto.randomBytes(24).toString('base64url');
    await db.passwordReset.create({
      data: { userId: user.id, token, expiresAt: new Date(Date.now() + 1000 * 60 * 60) },
    });
    const staff = await db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } });
    await db.notification.createMany({
      data: staff.map((s) => ({
        userId: s.id,
        title: 'Password reset requested',
        body: `${user.email} requested a password reset.`,
      })),
    });
    if (process.env.BASE44_PREVIEW_MODE === '1') {
      resetUrl = `/reset-password?token=${token}`;
    }
  }
  res.json({ ok: true, resetUrl });
});

router.post('/reset', async (req, res) => {
  const { token, password } = req.body ?? {};
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8)
    return res.status(400).json({ error: 'INVALID_INPUT' });
  const record = await db.passwordReset.findUnique({ where: { token } });
  if (!record || record.used || record.expiresAt < new Date())
    return res.status(400).json({ error: 'INVALID_TOKEN' });
  await db.user.update({
    where: { id: record.userId },
    data: { passwordHash: await hashPassword(password) },
  });
  await db.passwordReset.update({ where: { id: record.id }, data: { used: true } });
  setSession(res, record.userId);
  res.json({ ok: true });
});

router.get('/notifications', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const items = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  res.json({ items });
});

router.post('/notifications/read', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  await db.notification.updateMany({ where: { userId: user.id }, data: { read: true } });
  res.json({ ok: true });
});

export default router;
