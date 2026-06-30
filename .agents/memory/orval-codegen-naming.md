---
name: Orval codegen naming (api-zod vs api-client-react)
description: Where to import request validation zod schemas vs TS types, and how they are named, in this contract-first repo.
---

# Orval codegen naming

Two generated packages from `lib/api-spec/openapi.yaml` (regenerate with
`pnpm --filter @workspace/api-spec run codegen`):

- **`@workspace/api-zod`** — runtime zod schemas for request/response validation.
  Names are derived from the **operationId**, NOT the component schema name:
  `triggerSos` → `TriggerSosBody` (request body) and `TriggerSosResponse`.
  Server routes import these for `.safeParse(req.body)`.
- **`@workspace/api-client-react`** — React Query hooks + **TS types**. Hook is
  `use<OperationId>` (`useTriggerSos`); TS types use the **component schema**
  names (`SosBody`, `SosResult`).

**Why:** I imported a zod schema as `SosBody` from `@workspace/api-zod` and hit
`TS2693: 'SosBody' only refers to a type` — because that package exports
`TriggerSosBody` (operationId-based), and `SosBody` only exists as a *type* in
the client package.

**How to apply:** For server-side body validation, grep `lib/api-zod/src/generated/api.ts`
for the operationId-based export (`Trigger…Body`). For client TS types/hooks,
use the component schema name / `use<OperationId>` from `@workspace/api-client-react`.
