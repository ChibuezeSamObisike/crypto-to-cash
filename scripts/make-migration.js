import fs from 'fs';
import path from 'path';
// Get migration name from CLI args
const name = process.argv[2];
if (!name) {
    console.error('❌ Please provide a migration name.\nExample: npm run make-migration create_users_table');
    process.exit(1);
}
// Format timestamp (YYYY_MM_DD_HHMM)
const now = new Date();
const timestamp = `${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}_${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
const filename = `${timestamp}_${name}.sql`;
const migrationsDir = path.resolve('src', 'migrations');
const filePath = path.join(migrationsDir, filename);
// Ensure migrations folder exists
if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
}
// Template for new migration
const content = `-- Migration: ${name}
-- Created: ${now.toISOString()}

BEGIN;

-- Write your SQL statements below this line.


COMMIT;
`;
fs.writeFileSync(filePath, content);
console.log(`✅ Created migration: ${filePath}`);
//# sourceMappingURL=make-migration.js.map