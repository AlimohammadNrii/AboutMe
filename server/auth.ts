import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { db } from './db.js';

const SECRET = process.env.SESSION_SECRET || 'nouri-dev-session-secret';
const COOKIE = 'nouri_session';
const MAX_AGE = 60 * 60 * 24 * 30;

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'DESIGNER' | 'PROJECT_MANAGER' | 'CUSTOMER';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
};

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

function sign(value: string) {
  return crypto.createHmac('sha256', SECRET).update(value).digest('base64url');
}

export function createToken(userId: string) {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + MAX_AGE * 1000 })).toString(
    'base64url',
  );
  return `${payload}.${sign(payload)}`;
}

export function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { uid: string; exp: number };
    if (!data.uid || data.exp < Date.now()) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export function setSession(res: Response, userId: string) {
  res.cookie(COOKIE, createToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: MAX_AGE * 1000,
    path: '/',
  });
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE, { path: '/' });
}

export async function getUser(req: Request): Promise<SessionUser | null> {
  const token = req.cookies?.[COOKIE];
  const uid = readToken(token);
  if (!uid) return null;
  const user = await db.user.findUnique({
    where: { id: uid },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });
  return user;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export async function attachUser(req: Request, _res: Response, next: NextFunction) {
  try {
    req.user = (await getUser(req)) ?? undefined;
  } catch {
    req.user = undefined;
  }
  next();
}

export const STAFF_ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN', 'DESIGNER', 'PROJECT_MANAGER'];
export const isStaff = (role?: string) => !!role && STAFF_ROLES.includes(role as Role);

export function requireUser(req: Request, res: Response): SessionUser | null {
  if (!req.user) {
    res.status(401).json({ error: 'AUTH_REQUIRED' });
    return null;
  }
  return req.user;
}

export function requireStaff(req: Request, res: Response): SessionUser | null {
  const user = requireUser(req, res);
  if (!user) return null;
  if (!isStaff(user.role)) {
    res.status(403).json({ error: 'FORBIDDEN' });
    return null;
  }
  return user;
}

export function requireAdmin(req: Request, res: Response): SessionUser | null {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
    res.status(403).json({ error: 'FORBIDDEN' });
    return null;
  }
  return user;
}
