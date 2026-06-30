---
name: Accessibility / screen-reader strategy
description: How the website does feedback announcements for blind users (native screen readers, not in-app speech synthesis).
---

# Screen-reader / 无障碍 strategy

The blind-runner website is built for blind users running their OWN mobile screen
reader (VoiceOver / TalkBack), NOT the app's voice.

**Rule:** Do NOT use `window.speechSynthesis` in this app. In-app speech synthesis
talks over the user's native screen reader (double-talking) and is the wrong model.

**Why:** The user explicitly asked to drop the in-app read-aloud features (welcome
"朗读首页介绍", the "读屏开关" toggle, the 🔊 read-current-page button) and rely on
standard screen-reader support.

**How feedback works now:**
- `utils/tts.ts` is an aria-live announcer, not a TTS engine. `speak()`/`speakOnce()`/
  `speakPage()` are kept as names for back-compat but just call `announce()`, which
  pushes text into a global `<LiveRegion>` (polite + assertive `sr-only` regions).
- `LiveRegion` is mounted ONCE at the App root (outside the auth-conditional branch)
  so announcements survive the login→main transition; two separate instances drop
  messages during unmount/remount.
- Announce only from mutation `onSuccess`/`onError`, never optimistically before the
  async result (e.g. ActivityModal apply/cancel buttons must not pre-announce success).
- Focus management reduces top-to-bottom re-scan: tab change moves focus to the
  focusable `<main>` landmark; login page moves focus to its heading. Header/nav/main
  use landmark roles + aria-label.
- Inline error text that must be announced uses `role="alert"` (e.g. login error).
