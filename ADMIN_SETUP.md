# Admin Account Setup

This guide explains how to create the initial admin account securely.
Passwords are **never** hardcoded or stored in source control.

---

## Phase 1 (frontend only — current)

The frontend uses demo logins for preview:

| Role    | Email                           | Password  |
|---------|---------------------------------|-----------|
| Admin   | priya.nair@university.edu       | any text  |
| Student | arjun.sharma@university.edu     | any text  |

These are frontend-only stubs in `src/data/users.ts`. They vanish once you wire up the backend.

---

## Phase 2 (after backend is built)

### 1. Set environment variables

**Never put credentials in code or commit `.env` files.**

```bash
# Option A — export in your shell before running the script
export DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
export ADMIN_NAME="Dr. Priya Nair"
export ADMIN_EMAIL="priya.nair@university.edu"
export ADMIN_PASSWORD="YourSecurePassword123"
node scripts/create-admin.js

# Option B — inline (Linux/macOS)
DATABASE_URL="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." node scripts/create-admin.js

# Option B — inline (PowerShell)
$env:DATABASE_URL="..."; $env:ADMIN_EMAIL="..."; $env:ADMIN_PASSWORD="..."; node scripts/create-admin.js
```

### 2. What the script does

1. Reads credentials from `process.env` only — never from arguments or hardcoded values.
2. Validates email format and minimum password length (10 chars).
3. Hashes the password with **bcrypt at cost factor 12**.
4. Inserts a row into the `users` table with `role = 'admin'`.
5. Prints the new user's UUID — save it, do not share.

### 3. Password requirements

- Minimum 10 characters
- At least one uppercase letter, one number (enforced by the script)
- Never stored in plain text anywhere

### 4. Rotating the admin password

```bash
# When backend is built, run:
node scripts/rotate-admin-password.js
# (this script will be added in Phase 2)
```

### 5. Environment variables reference

| Variable          | Required | Description                                 |
|-------------------|----------|---------------------------------------------|
| `DATABASE_URL`    | Yes      | Neon PostgreSQL connection string            |
| `ADMIN_NAME`      | No       | Display name (default: "Admin")              |
| `ADMIN_EMAIL`     | Yes      | Admin login email                            |
| `ADMIN_PASSWORD`  | Yes      | Plain-text password (hashed before storage)  |
| `JWT_SECRET`      | Phase 2  | Random 64-char string for signing JWTs       |

Generate a secure `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
