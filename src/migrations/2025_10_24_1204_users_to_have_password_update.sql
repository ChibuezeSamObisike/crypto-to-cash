BEGIN;

-- Step 1: Add it as nullable
ALTER TABLE users
ADD COLUMN password TEXT;

-- Step 2: (optional) update existing users if you want
UPDATE users SET password = 'changeme';

-- Step 3: make it required
ALTER TABLE users
ALTER COLUMN password SET NOT NULL;

COMMIT;
