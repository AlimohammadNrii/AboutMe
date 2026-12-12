import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import { apiRouter } from './api.js'
import { initDb } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const port = Number(process.env.PORT || 3000)
const isProduction = process.env.NODE_ENV === 'production'

const app = express()
app.disable('x-powered-by')
app.use(express.json())
app.use(cookieParser())

app.use('/api', apiRouter)

await initDb()

if (isProduction) {
  app.use(express.static(path.join(root, 'dist')))
  app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')))
  app.listen(port, '0.0.0.0', () => {
    console.log(`rRW server listening on http://0.0.0.0:${port}`)
  })
} else {
  const { createServer } = await import('vite')
  const server = http.createServer(app)
  const vite = await createServer({
    root,
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server },
    },
  })

  app.use(vite.middlewares)

  server.listen(port, '0.0.0.0', () => {
    console.log(`rRW dev server listening on http://0.0.0.0:${port}`)
  })
}
