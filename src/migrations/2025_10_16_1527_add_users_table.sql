-- Migration: add_users_table
-- Created: 2025-10-16T14:27:32.512Z

BEGIN;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL
);


COMMIT;
