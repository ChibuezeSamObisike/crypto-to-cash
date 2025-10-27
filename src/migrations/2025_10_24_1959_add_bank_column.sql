-- Migration: add_bank_column
-- Created: 2025-10-24T18:59:03.948Z

BEGIN;

-- Add the new columns (must use a comma between them)
ALTER TABLE users
ADD COLUMN bankCode TEXT,
ADD COLUMN accountNumber TEXT;

-- Optionally set default values for existing rows
UPDATE users
SET bankCode = '000', accountNumber = '0000';

COMMIT;
