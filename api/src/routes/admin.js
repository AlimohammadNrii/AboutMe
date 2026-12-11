import { Router } from 'express'
import multer from 'multer'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { query } from '../db.js'
import { mapProject, mapNeighborhood, mapRequest } from '../mappers.js'
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  requireAdmin,
  hashPassword,
  verifyPassword,
  hasAdmin,
} from '../auth.js'

const router = Router()

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/data/uploads'
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg'
      cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`)
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.mimetype)) {
      return cb(new Error('فقط فایل تصویری مجاز است.'))
    }
    cb(null, true)
  },
})

/* ---------------------------------- auth ---------------------------------- */

router.get('/status', async (_req, res, next) => {
  try {
    res.json({ hasAdmin: await hasAdmin() })
  } catch (err) {
    next(err)
  }
})

router.post('/setup', async (req, res, next) => {
  try {
    if (await hasAdmin()) return res.status(409).json({ error: 'already_configured' })
    const password = String(req.body?.password ?? '')
    if (password.length < 8) {
      return res.status(400).json({ error: 'weak_password', message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' })
    }
    await query("INSERT INTO settings (key, value) VALUES ('admin_password', $1)", [hashPassword(password)])
    setSessionCookie(res, await createSessionToken())
    res.status(201).json({ ok: true })
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const password = String(req.body?.password ?? '')
    const { rows } = await query("SELECT value FROM settings WHERE key = 'admin_password'")
    if (!rows[0] || !verifyPassword(password, rows[0].value)) {
      return res.status(401).json({ error: 'invalid_credentials', message: 'رمز عبور نادرست است.' })
    }
    setSessionCookie(res, await createSessionToken())
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

router.get('/me', requireAdmin, (_req, res) => res.json({ ok: true, role: 'admin' }))

/* -------------------------------- projects -------------------------------- */

const projectPayload = (body = {}) => {
  const toArray = (value) =>
    Array.isArray(value)
      ? value.filter(Boolean)
      : String(value ?? '')
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean)

  let specs = body.specs
  if (typeof specs === 'string') {
    specs = Object.fromEntries(
      specs
        .split('\n')
        .map((line) => line.split(':'))
        .filter((parts) => parts.length >= 2)
        .map(([k, ...rest]) => [k.trim(), rest.join(':').trim()])
    )
  }

  return [
    String(body.slug ?? '').trim(),
    String(body.title ?? '').trim(),
    body.subtitle ?? null,
    body.description ?? null,
    body.concept ?? null,
    body.location ?? null,
    body.neighborhood || null,
    body.area === '' || body.area == null ? null : Number(body.area),
    body.price === '' || body.price == null ? null : Number(body.price),
    body.year === '' || body.year == null ? null : Number(body.year),
    body.category ?? null,
    body.propertyType ?? null,
    body.bedrooms === '' || body.bedrooms == null ? null : Number(body.bedrooms),
    body.bathrooms === '' || body.bathrooms == null ? null : Number(body.bathrooms),
    body.mainImage || null,
    JSON.stringify(toArray(body.gallery)),
    JSON.stringify(toArray(body.features)),
    JSON.stringify(specs && typeof specs === 'object' ? specs : {}),
    body.status === 'draft' ? 'draft' : 'published',
    Boolean(body.featured),
    Number(body.sortOrder) || 0,
  ]
}

router.get('/projects', requireAdmin, async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')
    res.json(rows.map(mapProject))
  } catch (err) {
    next(err)
  }
})

router.get('/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM projects WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json(mapProject(rows[0]))
  } catch (err) {
    next(err)
  }
})

router.post('/projects', requireAdmin, async (req, res, next) => {
  try {
    const values = projectPayload(req.body)
    if (!values[0] || !values[1]) {
      return res.status(400).json({ error: 'validation', message: 'نام و اسلاگ پروژه الزامی است.' })
    }
    const { rows } = await query(
      `INSERT INTO projects
        (slug, title, subtitle, description, concept, location, neighborhood, area, price, year,
         category, property_type, bedrooms, bathrooms, main_image, gallery, features, specs,
         status, featured, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       RETURNING *`,
      values
    )
    res.status(201).json(mapProject(rows[0]))
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'duplicate_slug', message: 'این اسلاگ قبلاً استفاده شده است.' })
    next(err)
  }
})

router.put('/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    const values = projectPayload(req.body)
    const { rows } = await query(
      `UPDATE projects SET
        slug=$1, title=$2, subtitle=$3, description=$4, concept=$5, location=$6, neighborhood=$7,
        area=$8, price=$9, year=$10, category=$11, property_type=$12, bedrooms=$13, bathrooms=$14,
        main_image=$15, gallery=$16, features=$17, specs=$18, status=$19, featured=$20, sort_order=$21
       WHERE id=$22 RETURNING *`,
      [...values, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json(mapProject(rows[0]))
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'duplicate_slug', message: 'این اسلاگ قبلاً استفاده شده است.' })
    next(err)
  }
})

router.delete('/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    const { rowCount } = await query('DELETE FROM projects WHERE id = $1', [req.params.id])
    if (!rowCount) return res.status(404).json({ error: 'not_found' })
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

/* ------------------------------ neighborhoods ----------------------------- */

router.get('/neighborhoods', requireAdmin, async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM neighborhoods ORDER BY sort_order ASC, id ASC')
    res.json(rows.map(mapNeighborhood))
  } catch (err) {
    next(err)
  }
})

const neighborhoodValues = (body = {}) => [
  String(body.slug ?? '').trim(),
  String(body.name ?? '').trim(),
  body.nameEn ?? null,
  body.tagline ?? null,
  body.description ?? null,
  body.atmosphere ?? null,
  body.coverImage || null,
  JSON.stringify(
    Array.isArray(body.highlights)
      ? body.highlights.filter(Boolean)
      : String(body.highlights ?? '')
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean)
  ),
  Number(body.sortOrder) || 0,
]

router.post('/neighborhoods', requireAdmin, async (req, res, next) => {
  try {
    const values = neighborhoodValues(req.body)
    if (!values[0] || !values[1]) {
      return res.status(400).json({ error: 'validation', message: 'نام و اسلاگ منطقه الزامی است.' })
    }
    const { rows } = await query(
      `INSERT INTO neighborhoods (slug, name, name_en, tagline, description, atmosphere, cover_image, highlights, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      values
    )
    res.status(201).json(mapNeighborhood(rows[0]))
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'duplicate_slug', message: 'این اسلاگ قبلاً استفاده شده است.' })
    next(err)
  }
})

router.put('/neighborhoods/:id', requireAdmin, async (req, res, next) => {
  try {
    const values = neighborhoodValues(req.body)
    const { rows } = await query(
      `UPDATE neighborhoods SET slug=$1, name=$2, name_en=$3, tagline=$4, description=$5,
        atmosphere=$6, cover_image=$7, highlights=$8, sort_order=$9 WHERE id=$10 RETURNING *`,
      [...values, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json(mapNeighborhood(rows[0]))
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'duplicate_slug', message: 'این اسلاگ قبلاً استفاده شده است.' })
    next(err)
  }
})

router.delete('/neighborhoods/:id', requireAdmin, async (req, res, next) => {
  try {
    const { rowCount } = await query('DELETE FROM neighborhoods WHERE id = $1', [req.params.id])
    if (!rowCount) return res.status(404).json({ error: 'not_found' })
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

/* ------------------------------- requests -------------------------------- */

router.get('/consultations', requireAdmin, async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM consultation_requests ORDER BY created_at DESC')
    res.json(rows.map(mapRequest))
  } catch (err) {
    next(err)
  }
})

router.patch('/consultations/:id', requireAdmin, async (req, res, next) => {
  try {
    const status = ['new', 'contacted', 'archived'].includes(req.body?.status) ? req.body.status : 'new'
    const { rows } = await query(
      'UPDATE consultation_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json(mapRequest(rows[0]))
  } catch (err) {
    next(err)
  }
})

router.delete('/consultations/:id', requireAdmin, async (req, res, next) => {
  try {
    await query('DELETE FROM consultation_requests WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

/* -------------------------------- uploads -------------------------------- */

router.post('/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'no_file' })
  res.status(201).json({ url: `/api/uploads/${req.file.filename}` })
})

export default router
