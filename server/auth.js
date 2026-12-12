import crypto from 'node:crypto'
import { pool } from './db.js'

export const SESSION_COOKIE = 'rrw_session'
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':')
  if (!salt || !hash) return false
  const candidate = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
}

export async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await pool.query('insert into sessions (token, user_id, expires_at) values ($1, $2, $3)', [
    token,
    userId,
    expiresAt,
  ])
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: SESSION_TTL_MS,
  })
}

export async function clearSession(req, res) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (token) await pool.query('delete from sessions where token = $1', [token])
  res.clearCookie(SESSION_COOKIE, { path: '/' })
}

export async function getSessionUser(req) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (!token) return null
  const { rows } = await pool.query(
    `select u.id, u.name, u.email
       from sessions s
       join users u on u.id = s.user_id
      where s.token = $1 and s.expires_at > now()`,
    [token],
  )
  return rows[0] || null
}
