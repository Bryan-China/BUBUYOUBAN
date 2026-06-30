---
name: Express params + Drizzle eq typing
description: Path params must be coerced to string before drizzle eq()
---

# `req.params.<x>` is `string | string[]`, breaks drizzle `eq`
With this repo's Express/TS config, `req.params.id` is typed `string | string[]` (a `!id` truthiness guard does NOT narrow away `string[]`). Passing it to `eq(col, value)` against a non-null text column fails with TS2769 "No overload matches this call".

**Fix (repo convention):** coerce with `const id = String(req.params.id);` before using it in `eq(...)` — see notifications.ts. Values that are plainly `string` (e.g. `req.user!.id`, parsed body fields) need no coercion.
