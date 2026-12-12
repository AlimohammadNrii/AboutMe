import pg from 'pg'
import { categories, vehicles } from './seed-data.js'

const { Pool } = pg

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://rrw:rrw@localhost:5432/rrw',
})

export const query = (text, params) => pool.query(text, params)

const schema = `
  create table if not exists categories (
    id serial primary key,
    slug text unique not null,
    name text not null,
    image text not null,
    position int not null default 0
  );

  create table if not exists vehicles (
    id serial primary key,
    slug text unique not null,
    name text not null,
    brand text not null,
    category text not null,
    price_per_day int not null,
    image text not null,
    gallery jsonb not null default '[]'::jsonb,
    seats int not null default 4,
    transmission text not null default 'Automatic',
    fuel text not null default 'Petrol',
    year int,
    badge text,
    description text,
    featured boolean not null default false,
    position int not null default 0
  );

  create table if not exists users (
    id serial primary key,
    name text not null,
    email text unique not null,
    password_hash text not null,
    created_at timestamptz not null default now()
  );

  create table if not exists sessions (
    token text primary key,
    user_id int not null references users(id) on delete cascade,
    expires_at timestamptz not null
  );

  create table if not exists bookings (
    id serial primary key,
    reference text unique not null,
    vehicle_id int not null references vehicles(id),
    user_id int references users(id) on delete set null,
    pickup_address text not null,
    dropoff_address text not null,
    pickup_at timestamptz not null,
    return_at timestamptz not null,
    days int not null,
    daily_rate int not null,
    total int not null,
    customer_name text not null,
    customer_email text not null,
    customer_phone text,
    status text not null default 'confirmed',
    created_at timestamptz not null default now()
  );

  create table if not exists contact_messages (
    id serial primary key,
    name text not null,
    email text not null,
    subject text not null,
    message text not null,
    created_at timestamptz not null default now()
  );

  create table if not exists newsletter_subscribers (
    id serial primary key,
    email text unique not null,
    created_at timestamptz not null default now()
  );
`

async function seed() {
  const client = await pool.connect()
  try {
    await client.query('begin')

    for (const category of categories) {
      await client.query(
        'insert into categories (slug, name, image, position) values ($1, $2, $3, $4) on conflict (slug) do nothing',
        [category.slug, category.name, category.image, category.position],
      )
    }

    for (const vehicle of vehicles) {
      await client.query(
        `insert into vehicles
           (slug, name, brand, category, price_per_day, image, gallery, seats, transmission, fuel, year, badge, description, featured, position)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         on conflict (slug) do nothing`,
        [
          vehicle.slug,
          vehicle.name,
          vehicle.brand,
          vehicle.category,
          vehicle.price_per_day,
          vehicle.image,
          JSON.stringify(vehicle.gallery),
          vehicle.seats,
          vehicle.transmission,
          vehicle.fuel,
          vehicle.year,
          vehicle.badge,
          vehicle.description,
          vehicle.featured,
          vehicle.position,
        ],
      )
    }

    await client.query('commit')
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
  }
}

export async function initDb() {
  for (let attempt = 1; attempt <= 40; attempt += 1) {
    try {
      await pool.query('select 1')
      break
    } catch (error) {
      if (attempt === 40) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }

  await pool.query(schema)

  const { rows } = await pool.query('select count(*)::int as count from vehicles')
  if (rows[0].count === 0) await seed()
}
