---
name: Accessibility / screen-reader strategy
description: How the website does feedback announcements for blind users (native screen readers + optional in-app speech).
---

# Screen-reader / 无障碍 strategy

Two layers, by deliberate decision:

1. **aria-live (always on, default path).** Feedback is pushed into an `sr-only`
   live region so the user's OWN native screen reader (VoiceOver / TalkBack) reads it.
   This is the primary mechanism and never conflicts with native readers.
2. **In-app 读屏 (speechSynthesis), opt-in only.** A blind-only floating toggle,
   default OFF; when ON, the app also reads feedback/pages aloud via the browser.

**Why this shape:** The user first asked to drop in-app read-aloud and rely on native
screen readers; then asked to bring 读屏 back as an opt-in that is off by default and
available to blind users only. Both requirements must hold together.

**Durable constraints / gotchas:**
- Do NOT persist the 读屏 toggle in localStorage — the project rule is "localStorage
  only stores token + SOS contacts." Keep it in component state (resets to off each
  session), which also satisfies "starts off."
- The opt-in toggle is gated on the blind role at the App level. Because enablement is
  a module-level flag, its UI owner must force-disable on unmount (logout / role
  switch) or speech can keep playing while the control is gone — i.e. tie the flag's
  lifetime to the blind-only control's lifetime.
- aria-live region must be mounted ONCE at the App root (outside the auth-conditional
  branch); two instances drop announcements during the login→main unmount/remount.
- Announce only from mutation `onSuccess`/`onError`, never optimistically before the
  async result resolves, or failures get announced as successes.
- Reduce screen-reader re-scan per page: move focus to the `<main>` landmark on tab
  change and to the heading on login; use header/main/nav landmark roles.
