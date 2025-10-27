-- Migration: users_to_have_password
-- Created: 2025-10-24T10:36:01.031Z

BEGIN;

-- Write your SQL statements below this line.
ALTER TABLE users
ADD COLUMN password TEXT NOT NULL


COMMIT;
