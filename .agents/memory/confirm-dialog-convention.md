---
name: Confirmation dialog convention
description: How destructive/important actions get二次确认 in the website, and why SOS is exempt.
---

Destructive or important user actions in `artifacts/website` go through the shared
`useConfirm()` promise dialog (`components/ConfirmDialog.tsx`, provided by
`ConfirmProvider` in `main.tsx`), not native `window.confirm`.

**Why:** blind-runner app — accidental taps are costly; the dialog is screen-reader-first
(role=alertdialog, TTS via `speak()`, focus trap, focus restore, autofocus on Cancel).

**How to apply:**
- New mutating actions (apply/cancel/complete/assign/unpair/logout/cancel-activity) should
  await `useConfirm()` before mutating.
- **SOS is deliberately NOT confirmed** — it must fire instantly on tap. Do not add a
  confirm to the SOS button.
- Ownership of the confirm must live in exactly one layer. `ActivityModal` confirms its own
  apply/cancelApply/cancel-activity buttons, so parents pass *bare* mutate callbacks to it
  (e.g. MySessionsTab passes `doCancel`, not the confirming `handleCancel`). List-level
  buttons that bypass the modal keep their own confirm. Putting confirm in both layers =
  double dialog.

Accessibility convention: nearly every emoji in the UI is paired with a visible text label
(nav icon+label, "🟢 轻松", "📍 地点", empty-state captions, notification TYPE_LABEL under the
emoji). Purely decorative icons (🔍 search, ✕ close) instead carry an `aria-label` and/or
`aria-hidden`. Keep this pairing when adding new emoji.
