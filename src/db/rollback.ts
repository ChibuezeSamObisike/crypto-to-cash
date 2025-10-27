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

async function getLastApplied(): Promise<string | null> {
  const res = await client.query<{ name: string }>(
    'SELECT name FROM migrations ORDER BY run_on DESC, id DESC LIMIT 1'
  );
  return res.rows[0]?.name ?? null;
}

async function applyDown(migrationName: string) {
  const downName = migrationName.replace(/\.sql$/i, '.down.sql');
  const downPath = path.join(MIGRATIONS_DIR, downName);

  if (!fs.existsSync(downPath)) {
    console.log(
      `⚠️  No rollback file found for ${migrationName} -> expected: ${downName}`
    );
    return;
  }

  const sql = fs.readFileSync(downPath, 'utf8');
  console.log(`⏪ Rolling back: ${migrationName} using ${downName}`);

  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('DELETE FROM migrations WHERE name = $1', [
      migrationName,
    ]);
    await client.query('COMMIT');
    console.log(`✅ Rolled back: ${migrationName}`);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error(`❌ Rollback failed for ${migrationName}:`, err.message);
    throw err;
  }
}

async function rollbackOne() {
  await setup();

  const last = await getLastApplied();
  if (!last) {
    console.log('⚠️  No applied migrations to rollback.');
    return;
  }

  await applyDown(last);
}

rollbackOne()
  .catch((err) => {
    console.error('Rollback failed:', err.message);
  })
  .finally(() => client.end());
