import crypto from 'node:crypto'
import { query } from './db.js'

const COOKIE_NAME = 'kodino_admin'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

let cachedSecret = null

async function sessionSecret() {
  if (cachedSecret) return cachedSecret
  const existing = await query("SELECT value FROM settings WHERE key = 'session_secret'")
  if (existing.rows[0]) {
    cachedSecret = existing.rows[0].value
    return cachedSecret
  }
  const generated = crypto.randomBytes(32).toString('hex')
  await query(
    "INSERT INTO settings (key, value) VALUES ('session_secret', $1) ON CONFLICT (key) DO NOTHING",
    [generated]
  )
  const stored = await query("SELECT value FROM settings WHERE key = 'session_secret'")
  cachedSecret = stored.rows[0].value
  return cachedSecret
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false
  const [salt, hash] = stored.split(':')
  const candidate = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
}

async function sign(payload) {
  const secret = await sessionSecret()
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url')
}

export async function createSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + SESSION_TTL_SECONDS * 1000 })
  ).toString('base64url')
  return `${payload}.${await sign(payload)}`
}

export async function readSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [payload, signature] = token.split('.')
  const expected = await sign(payload)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (data.role !== 'admin' || !data.exp || data.exp < Date.now()) return null
    return data
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000,
    secure: false,
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

export async function requireAdmin(req, res, next) {
  const session = await readSessionToken(req.cookies?.[COOKIE_NAME])
  if (!session) return res.status(401).json({ error: 'unauthorized' })
  next()
}

export async function hasAdmin() {
  const { rows } = await query("SELECT value FROM settings WHERE key = 'admin_password'")
  return Boolean(rows[0]?.value)
}
