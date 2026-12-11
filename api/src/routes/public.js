import { Router } from 'express'
import { query } from '../db.js'
import { mapProject, mapNeighborhood } from '../mappers.js'

const router = Router()

const toAsciiDigits = (value = '') =>
  String(value)
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

router.get('/health', (_req, res) => res.json({ ok: true }))

router.get('/projects', async (req, res, next) => {
  try {
    const { neighborhood, limit } = req.query
    const params = []
    let sql = "SELECT * FROM projects WHERE status = 'published'"
    if (neighborhood) {
      params.push(neighborhood)
      sql += ` AND neighborhood = $${params.length}`
    }
    sql += ' ORDER BY sort_order ASC, id ASC'
    if (limit) {
      params.push(Math.min(Number(limit) || 12, 50))
      sql += ` LIMIT $${params.length}`
    }
    const { rows } = await query(sql, params)
    res.json(rows.map(mapProject))
  } catch (err) {
    next(err)
  }
})

router.get('/projects/:slug', async (req, res, next) => {
  try {
    const { rows } = await query(
      "SELECT * FROM projects WHERE slug = $1 AND status = 'published'",
      [req.params.slug]
    )
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    const project = mapProject(rows[0])

    const related = await query(
      `SELECT * FROM projects
       WHERE status = 'published' AND id <> $1
       ORDER BY (neighborhood = $2) DESC, sort_order ASC
       LIMIT 3`,
      [project.id, project.neighborhood]
    )
    res.json({ project, related: related.rows.map(mapProject) })
  } catch (err) {
    next(err)
  }
})

router.get('/neighborhoods', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM neighborhoods ORDER BY sort_order ASC, id ASC')
    const counts = await query(
      "SELECT neighborhood, COUNT(*)::int AS c FROM projects WHERE status = 'published' GROUP BY neighborhood"
    )
    const countMap = Object.fromEntries(counts.rows.map((r) => [r.neighborhood, r.c]))
    res.json(
      rows.map((row) => ({ ...mapNeighborhood(row), projectCount: countMap[row.slug] ?? 0 }))
    )
  } catch (err) {
    next(err)
  }
})

router.get('/neighborhoods/:slug', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM neighborhoods WHERE slug = $1', [req.params.slug])
    if (!rows[0]) return res.status(404).json({ error: 'not_found' })
    const projects = await query(
      "SELECT * FROM projects WHERE status = 'published' AND neighborhood = $1 ORDER BY sort_order ASC",
      [req.params.slug]
    )
    res.json({
      neighborhood: mapNeighborhood(rows[0]),
      projects: projects.rows.map(mapProject),
    })
  } catch (err) {
    next(err)
  }
})

router.post('/consultations', async (req, res, next) => {
  try {
    const { fullName, phone, email, neighborhood, project, message } = req.body ?? {}
    const name = String(fullName ?? '').trim()
    const cleanPhone = toAsciiDigits(phone).replace(/[\s-()]/g, '')
    const cleanEmail = String(email ?? '').trim()

    const errors = {}
    if (name.length < 3) errors.fullName = 'نام و نام خانوادگی را کامل وارد کنید.'
    if (!/^\+?\d{7,15}$/.test(cleanPhone)) errors.phone = 'شماره تماس معتبر نیست.'
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) errors.email = 'ایمیل معتبر نیست.'
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors })

    const { rows } = await query(
      `INSERT INTO consultation_requests (full_name, phone, email, neighborhood, project, message)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at`,
      [name, cleanPhone, cleanEmail || null, neighborhood || null, project || null, String(message ?? '').trim() || null]
    )
    res.status(201).json({ ok: true, id: rows[0].id })
  } catch (err) {
    next(err)
  }
})

export default router
