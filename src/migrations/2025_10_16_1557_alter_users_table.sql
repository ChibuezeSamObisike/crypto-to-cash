-- Migration: alter_users_table
-- Created: 2025-10-16T14:57:28.501Z

BEGIN;

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop old primary key constraint
ALTER TABLE users DROP CONSTRAINT users_pkey;

-- Change id type to uuid and generate new UUIDs
ALTER TABLE users
ALTER COLUMN id DROP DEFAULT,
ALTER COLUMN id TYPE uuid USING gen_random_uuid(),
ADD PRIMARY KEY (id);

COMMIT;

