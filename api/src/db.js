import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedDatabase } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
})

export const query = (text, params) => pool.query(text, params)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function initDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await pool.query('SELECT 1')
      break
    } catch (err) {
      if (attempt === 30) throw err
      await sleep(1000)
    }
  }
  await pool.query(schema)
  await seedDatabase(query)
  console.log('[db] schema ready')
}
