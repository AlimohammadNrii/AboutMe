import crypto from 'node:crypto'
import { Router } from 'express'
import { pool } from './db.js'
import { clearSession, createSession, getSessionUser, hashPassword, verifyPassword } from './auth.js'

export const apiRouter = Router()

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

apiRouter.get('/health', (_req, res) => res.json({ ok: true }))

/* ---------------------------------- auth --------------------------------- */

apiRouter.get('/auth/me', async (req, res) => {
  const user = await getSessionUser(req)
  res.json({ user })
})

apiRouter.post('/auth/register', async (req, res) => {
  const name = String(req.body?.name || '').trim()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  const errors = {}
  if (name.length < 2) errors.name = 'Please enter your full name.'
  if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'
  if (password.length < 8) errors.password = 'Use at least 8 characters.'
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'Please check the highlighted fields.', errors })
  }

  const existing = await pool.query('select id from users where email = $1', [email])
  if (existing.rows.length) {
    return res.status(409).json({
      message: 'An account with this email already exists.',
      errors: { email: 'This email is already registered.' },
    })
  }

  const { rows } = await pool.query(
    'insert into users (name, email, password_hash) values ($1, $2, $3) returning id, name, email',
    [name, email, hashPassword(password)],
  )
  await createSession(res, rows[0].id)
  res.status(201).json({ user: rows[0] })
})

apiRouter.post('/auth/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  const errors = {}
  if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'Please check the highlighted fields.', errors })
  }

  const { rows } = await pool.query('select id, name, email, password_hash from users where email = $1', [email])
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  await createSession(res, user.id)
  res.json({ user: { id: user.id, name: user.name, email: user.email } })
})

apiRouter.post('/auth/logout', async (req, res) => {
  await clearSession(req, res)
  res.json({ ok: true })
})

/* -------------------------------- catalogue ------------------------------- */

apiRouter.get('/categories', async (_req, res) => {
  const { rows } = await pool.query('select slug, name, image from categories order by position asc')
  res.json({ categories: rows })
})

apiRouter.get('/facets', async (_req, res) => {
  const brands = await pool.query(
    'select brand as name, count(*)::int as count from vehicles group by brand order by brand asc',
  )
  const categories = await pool.query(
    'select category as name, count(*)::int as count from vehicles group by category order by category asc',
  )
  res.json({ brands: brands.rows, categories: categories.rows })
})

function buildVehicleFilters(query) {
  const where = []
  const params = []
  const push = (value) => {
    params.push(value)
    return `$${params.length}`
  }

  const q = String(query.q || '').trim()
  if (q) {
    const like = push(`%${q}%`)
    where.push(`(v.name ilike ${like} or v.brand ilike ${like} or v.category ilike ${like})`)
  }

  const brands = String(query.brand || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  if (brands.length) where.push(`v.brand = any(${push(brands)})`)

  const categories = String(query.category || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  if (categories.length) where.push(`v.category = any(${push(categories)})`)

  if (query.minPrice) where.push(`v.price_per_day >= ${push(Number(query.minPrice))}`)
  if (query.maxPrice) where.push(`v.price_per_day <= ${push(Number(query.maxPrice))}`)
  if (query.featured === 'true') where.push('v.featured = true')

  if (query.start && query.end) {
    const start = push(new Date(query.start).toISOString())
    const end = push(new Date(query.end).toISOString())
    where.push(
      `not exists (
         select 1 from bookings b
          where b.vehicle_id = v.id
            and b.status <> 'cancelled'
            and b.pickup_at < ${end}
            and b.return_at > ${start}
       )`,
    )
  }

  const sortMap = {
    price_asc: 'v.price_per_day asc, v.position asc',
    price_desc: 'v.price_per_day desc, v.position asc',
    name: 'v.name asc',
  }
  const orderBy = sortMap[query.sort] || 'v.position asc'

  return { where, params, orderBy }
}

apiRouter.get('/vehicles', async (req, res) => {
  const { where, params, orderBy } = buildVehicleFilters(req.query)
  const clause = where.length ? `where ${where.join(' and ')}` : ''
  const limit = Number(req.query.limit) > 0 ? `limit ${Number(req.query.limit)}` : ''

  const { rows } = await pool.query(
    `select v.* from vehicles v ${clause} order by ${orderBy} ${limit}`,
    params,
  )
  res.json({ vehicles: rows })
})

apiRouter.get('/vehicles/:slug', async (req, res) => {
  const { rows } = await pool.query('select * from vehicles where slug = $1 or id::text = $1', [
    req.params.slug,
  ])
  if (!rows.length) return res.status(404).json({ message: 'Vehicle not found.' })
  res.json({ vehicle: rows[0] })
})

/* -------------------------------- bookings -------------------------------- */

apiRouter.post('/bookings', async (req, res) => {
  const body = req.body || {}
  const user = await getSessionUser(req)

  const pickupAt = new Date(body.pickupAt)
  const returnAt = new Date(body.returnAt)
  const pickupAddress = String(body.pickupAddress || '').trim()
  const dropoffAddress = String(body.dropoffAddress || '').trim()
  const customerName = String(body.customerName || user?.name || '').trim()
  const customerEmail = String(body.customerEmail || user?.email || '').trim().toLowerCase()
  const customerPhone = String(body.customerPhone || '').trim()

  const errors = {}
  if (!pickupAddress) errors.pickupAddress = 'Enter a pick-up address.'
  if (!dropoffAddress) errors.dropoffAddress = 'Enter a drop-off address.'
  if (Number.isNaN(pickupAt.getTime())) errors.pickupAt = 'Choose a pick-up date.'
  if (Number.isNaN(returnAt.getTime())) errors.returnAt = 'Choose a return date.'
  if (!errors.pickupAt && !errors.returnAt && returnAt <= pickupAt) {
    errors.returnAt = 'The return date must be after the pick-up date.'
  }
  if (customerName.length < 2) errors.customerName = 'Enter your full name.'
  if (!emailPattern.test(customerEmail)) errors.customerEmail = 'Enter a valid email address.'
  if (customerPhone && customerPhone.replace(/\D/g, '').length < 6) {
    errors.customerPhone = 'Enter a valid phone number.'
  }
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'Please check the highlighted fields.', errors })
  }

  const { rows: vehicleRows } = await pool.query('select * from vehicles where id = $1', [
    Number(body.vehicleId),
  ])
  const vehicle = vehicleRows[0]
  if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' })

  const conflict = await pool.query(
    `select id from bookings
      where vehicle_id = $1 and status <> 'cancelled' and pickup_at < $3 and return_at > $2`,
    [vehicle.id, pickupAt.toISOString(), returnAt.toISOString()],
  )
  if (conflict.rows.length) {
    return res.status(409).json({
      message: `${vehicle.name} is already reserved for those dates. Please choose another window.`,
    })
  }

  const days = Math.max(1, Math.ceil((returnAt - pickupAt) / 86400000))
  const total = days * vehicle.price_per_day
  const reference = `RRW-${crypto.randomBytes(3).toString('hex').toUpperCase()}`

  const { rows } = await pool.query(
    `insert into bookings
       (reference, vehicle_id, user_id, pickup_address, dropoff_address, pickup_at, return_at,
        days, daily_rate, total, customer_name, customer_email, customer_phone)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     returning *`,
    [
      reference,
      vehicle.id,
      user?.id || null,
      pickupAddress,
      dropoffAddress,
      pickupAt.toISOString(),
      returnAt.toISOString(),
      days,
      vehicle.price_per_day,
      total,
      customerName,
      customerEmail,
      customerPhone || null,
    ],
  )

  res.status(201).json({ booking: { ...rows[0], vehicle } })
})

apiRouter.get('/bookings/mine', async (req, res) => {
  const user = await getSessionUser(req)
  if (!user) return res.status(401).json({ message: 'Sign in to see your bookings.' })

  const { rows } = await pool.query(
    `select b.*, v.name as vehicle_name, v.image as vehicle_image, v.slug as vehicle_slug
       from bookings b
       join vehicles v on v.id = b.vehicle_id
      where b.user_id = $1
      order by b.created_at desc`,
    [user.id],
  )
  res.json({ bookings: rows })
})

/* ---------------------------- messages + leads ---------------------------- */

apiRouter.post('/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const subject = String(req.body?.subject || '').trim()
  const message = String(req.body?.message || '').trim()

  const errors = {}
  if (name.length < 2) errors.name = 'Enter your full name.'
  if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'
  if (!subject) errors.subject = 'Choose a subject.'
  if (message.length < 10) errors.message = 'Tell us a little more (10 characters minimum).'
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'Please check the highlighted fields.', errors })
  }

  await pool.query('insert into contact_messages (name, email, subject, message) values ($1,$2,$3,$4)', [
    name,
    email,
    subject,
    message,
  ])
  res.status(201).json({ ok: true, message: 'Thanks — our team replies within one business day.' })
})

apiRouter.post('/newsletter', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!emailPattern.test(email)) {
    return res.status(422).json({ message: 'Enter a valid email address.', errors: { email: 'Enter a valid email address.' } })
  }

  await pool.query('insert into newsletter_subscribers (email) values ($1) on conflict (email) do nothing', [email])
  res.status(201).json({ ok: true, message: 'You are on the list. Look out for our next drop.' })
})
