import fs from 'fs';
import path from 'path';
import { cwd } from 'process';

import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  host: process.env.PGHOST,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

const getMigrationsDirectory = () => {
  return path.join(cwd(), 'src', 'migrations');
};

const readMigrationsDirectory = () => {
  return fs.readdirSync(getMigrationsDirectory());
};

const getOnlineMigrationsOnServer = async () => {
  try {
    client.connect();
    const result = await client.query('SELECT name FROM migrations');
    console.log('result', result.rows);
    return result.rows;
  } catch (error) {
  } finally {
    client.end();
  }
};

const getLocalNotYetRanMigrations = async () => {
  const onlineMigrs = await getOnlineMigrationsOnServer();
  const onlineMigrations = onlineMigrs.map((val) => val.name);

  const localMigrations = readMigrationsDirectory();

  const notYetRan = localMigrations
    .filter((migr) => migr.includes(onlineMigrations))
    .sort();

  return notYetRan;
};

const runMigrationOnSQLAndSaveToMigrationTable = async () => {
  const notYetRan = await getLocalNotYetRanMigrations();

  if (notYetRan.length === 0) {
    console.log('✅ All migrations are up to date.');
    return;
  }

  notYetRan.forEach(async (migration) => {
    try {
      const rd = fs.readFileSync(
        path.join(getMigrationsDirectory(), migration),
        'utf-8'
      );
      console.log(`🚀 Running ${notYetRan.length} pending migration(s)...`);
      await client.query('BEGIN');
      await client.query(rd);
      await client.query('INSERT INTO migrations(name) VALUES($1)', [
        migration,
      ]);
      await client.query('COMMIT');
      console.log(`✅ Done: ${file}`);
      console.log('🏁 All migrations applied.');
    } catch (error) {
      client.query('ROLLBACK');
      console.error(`❌ Error running ${file}:`, err.message);
      throw err;
    } finally {
      client.end();
    }
  });
};

runMigrationOnSQLAndSaveToMigrationTable();
