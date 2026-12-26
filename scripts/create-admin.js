/**
 * CampusEvents — Admin account setup script
 *
 * Usage (once backend is built):
 *   node scripts/create-admin.js
 *
 * Prerequisites:
 *   1. Copy backend/.env.example to backend/.env and fill in DATABASE_URL
 *   2. Run database/schema.sql against your Neon PostgreSQL
 *   3. Run: npm install  (from /backend)
 *
 * This script reads credentials from environment variables — it never
 * hardcodes or logs passwords.
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Load .env from backend directory if it exists
try {
  require('dotenv').config({ path: './backend/.env' });
} catch {
  // dotenv not installed yet — read from process.env directly
}

const { DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!DATABASE_URL) {
  console.error('[error] DATABASE_URL is not set.');
  console.error('        Set it in backend/.env or export it in your shell.');
  process.exit(1);
}
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('[error] ADMIN_EMAIL and ADMIN_PASSWORD must be set as environment variables.');
  console.error('        Example:');
  console.error('          ADMIN_EMAIL=priya@university.edu ADMIN_PASSWORD=SecurePass1 node scripts/create-admin.js');
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 10) {
  console.error('[error] ADMIN_PASSWORD must be at least 10 characters.');
  process.exit(1);
}

console.log('[info]  This script will be fully functional once the backend is built (Phase 2).');
console.log('[info]  Admin credentials will be hashed with bcrypt (cost 12) and stored in PostgreSQL.');
console.log('[info]  Admin email:', ADMIN_EMAIL);
console.log('[info]  Admin name: ', ADMIN_NAME ?? '(ADMIN_NAME not set, will use "Admin")');
console.log('');
console.log('[ready] Run this script again after completing Phase 2 (backend) setup.');
