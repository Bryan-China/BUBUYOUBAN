---
name: Backend access-control rules (步步有伴 api-server)
description: Ban enforcement and single-item visibility must not be trusted from the JWT alone
---

Two access-control rules surfaced during the localStorage→Postgres migration code review:

1. **Ban must be enforced on every authenticated request, not just at login.** JWTs are long-lived (30d). Checking `banned` only at login means a user banned after token issuance keeps access until expiry. The per-request auth middleware must reload the user row by id and reject missing (401) / banned (403). Do not trust role/status claims baked into the token for account-state decisions. The same applies to any write that *targets* a user (e.g. admin assigning a runner): re-check the target's `banned`/role from the DB, never from client input or stale UI state.

2. **Single-item GET must mirror list-endpoint visibility, and state-mutating routes need lifecycle guards.** The list endpoint filters non-public statuses for non-auditors; any "get one" route must reapply the same visibility predicate. Likewise, transition endpoints (assign/cancel/complete) must guard on current status so terminal/hidden records (`completed`/`cancelled`/`hidden`) can't be silently reopened.

3. **"Login required (no guest)" means read endpoints use the strict auth gate, not optional attach-user.** A global optional `attachUser` middleware is fine, but each read route that must be gated has to declare `requireAuth` itself — optional middleware alone leaves anonymous reads open.

**Why:** these are the classic broken-access-control gaps that pass typecheck and curl-happy-path but fail security review.
