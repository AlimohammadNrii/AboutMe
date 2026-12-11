import express from 'express'
import cookieParser from 'cookie-parser'
import { initDatabase } from './db.js'
import publicRoutes from './routes/public.js'
import adminRoutes from './routes/admin.js'

const app = express()
const PORT = Number(process.env.PORT) || 4000
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/data/uploads'

app.disable('x-powered-by')
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.use('/api/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }))
app.use('/api', publicRoutes)
app.use('/api/admin', adminRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'not_found', path: req.path })
})

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[api]', err)
  res.status(500).json({ error: 'server_error', message: err?.message ?? 'خطای سرور' })
})

initDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => console.log(`[api] listening on ${PORT}`))
  })
  .catch((err) => {
    console.error('[api] failed to initialise database', err)
    process.exit(1)
  })
