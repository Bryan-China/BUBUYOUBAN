---
name: users dual password columns
description: The users table stores both a plaintext password and a bcrypt password_hash; login uses the hash, so edits must update both.
---

The `users` table has TWO password-related columns: `password` (plaintext, kept for the auditor admin UI display per a deliberate product decision) and `password_hash` (bcrypt).

**Rule:** Login (`/api/auth/login`) authenticates with `bcrypt.compare(password, password_hash)`. The plaintext `password` column is NOT consulted for auth.

**Why this bites:** If you reset/restore a user's password directly via SQL by only updating the plaintext `password` column, login still uses the stale `password_hash` — the displayed password and the working password silently diverge.

**How to apply:** When changing a password outside the API, update both columns together. Generate the hash with the api-server's `bcryptjs`:
`cd artifacts/api-server && node -e "console.log(require('bcryptjs').hashSync('<pw>',10))"`
then `UPDATE users SET password='<pw>', password_hash='<hash>' WHERE ...`. Prefer the auditor PATCH `/users/{id}` endpoint, which hashes correctly on its own.
