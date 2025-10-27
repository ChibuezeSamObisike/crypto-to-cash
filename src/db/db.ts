import { Client, Pool, PoolConfig } from 'pg';
import { config } from 'dotenv';

config();

export const pool: Pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT || 5432),
});

const pgConfig: PoolConfig = {
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT || 5432),
};

export const createPgPool = (config?: PoolConfig) => {
  return new Pool({ ...pgConfig, ...config });
};

export const createPgClient = (config?: PoolConfig) => {
  return new Client({ ...pgConfig, ...config });
};

export default pool;
