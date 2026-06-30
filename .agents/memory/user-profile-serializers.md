---
name: User profile serializer & denormalized name sync
description: Gotchas when changing the user shape or renaming users in the 步步有伴 platform
---

# User shape changes touch multiple serializers
The `UserProfile`/`AdminUser` contract is hand-serialized in MORE than one route, not a single helper. When a field is added/removed from the user contract, audit every route that builds a `user`-shaped object — at minimum the users route serializers, `auth` profile, and the `ratings` leaderboard entry. typecheck does NOT catch drift in these hand-built objects because they return `res.json(...)` of plain objects.

**Why:** A contract change (dropping `banned`, adding `phone`) left the ratings leaderboard serializer emitting the stale shape; only manual review caught it.

**How to apply:** After any user-contract edit, `rg` the dropped/added field name across `artifacts/api-server/src/routes/` and reconcile each match.

# Denormalized user names live on activities
`activities` stores denormalized `volunteer_name` / `runner_name` (plus the FK ids). Renaming a user requires a follow-up `UPDATE activities ... FROM users` for both columns or stale names persist in listings.
