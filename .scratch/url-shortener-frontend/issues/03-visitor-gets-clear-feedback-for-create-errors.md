# 03: Visitor gets clear feedback for create errors

**What to build:** When creating a **Link** fails or finds an existing one, a visitor always learns what happened and what to do next. Validation problems appear beside the field and in a focusable summary, quota and rate-limit responses get plain-language guidance, and a duplicate **Long URL** leads to the already-existing **Link**.

**Blocked by:** 01 — Visitor can create a Link from the home page

**Status:** resolved

- [x] A 400 validation response shows inline field errors and a focusable summary whose items link to the invalid fields.
- [x] Entered values are preserved after any failed submit; no field is silently cleared.
- [x] A 409 response shows a sign-up prompt instead of a generic red error.
- [x] A 429 response shows a retry time taken from `Retry-After`.
- [x] A 200 response for an existing **Long URL** shows a clear "already have this Link" message with the same result card.
- [x] Validation happens on blur or submit, not on the first keystroke; errors stay visible until fixed and are announced to screen readers.
- [x] Pure helpers for status-to-message mapping, including `Retry-After`, are covered by the existing Bun test runner.
- [x] Typechecking, linting, tests and a production build pass.
