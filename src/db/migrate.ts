import fs from 'fs';
import path from 'path';
import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  host: process.env.PGHOST,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

const MIGRATIONS_DIR = path.resolve('src', 'migrations');

async function setup() {
  await client.connect();
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      run_on TIMESTAMP DEFAULT NOW()
    )
  `);
}

async function appliedMigrations(): Promise<string[]> {
  const result = await client.query('SELECT name FROM migrations');
  return result.rows.map((r) => r.name);
}

async function applyMigration(file: string) {
  const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
  console.log(`➡️  Running migration: ${file}`);

  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO migrations(name) VALUES($1)', [file]);
    await client.query('COMMIT');
    console.log(`✅ Done: ${file}`);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error(`❌ Error running ${file}:`, err.message);
    throw err;
  }
}

async function runMigrations() {
  await setup();

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  const done = await appliedMigrations();
  const pending = files.filter((f) => !done.includes(f));

  if (pending.length === 0) {
    console.log('✅ All migrations are up to date.');
    return;
  }

  console.log(`🚀 Running ${pending.length} pending migration(s)...`);
  for (const file of pending) await applyMigration(file);
  console.log('🏁 All migrations applied.');
}

runMigrations()
  .catch((err) => {
    console.error('Migration failed:', err.message);
  })
  .finally(() => client.end());
