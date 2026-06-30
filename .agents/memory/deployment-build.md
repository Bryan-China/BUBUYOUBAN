---
name: Deployment build & vite config env
description: Why vite.config.ts must not hard-require runtime env (PORT/BASE_PATH) at config-load time.
---

# Deployment build / vite config env

**Rule:** A vite artifact's `vite.config.ts` must NOT `throw` on missing `PORT` /
`BASE_PATH` during a production `vite build`. Only enforce them when serving
(dev/preview). Detect with `const isServe = !process.argv.includes("build")` and
default `base` to `"/"` and port to a harmless value for build.

**Why:** Publishing runs the ROOT `pnpm run build` (typecheck + `pnpm -r --if-present
run build`), which recursively builds EVERY workspace package — including dev-only
artifacts like the `design`/Canvas `mockup-sandbox` that have NO `[services.production]`
in their `artifact.toml`. The per-artifact `[services.env]` (PORT/BASE_PATH) is only
injected when the platform runs that artifact's own service, NOT during the root
recursive build, so configs that require those vars at load time crash the publish
build (the failure surfaces on whichever artifact builds first, e.g. mockup-sandbox).
A server PORT is never needed to produce static build output anyway.

**Gotcha:** Do NOT convert these configs to `defineConfig(async ({command}) => ...)`
to get `command` — the async/Promise return fails vite's `defineConfig` type overloads
(TS2769). Keep the object form and gate the throws with the `process.argv` check above.
