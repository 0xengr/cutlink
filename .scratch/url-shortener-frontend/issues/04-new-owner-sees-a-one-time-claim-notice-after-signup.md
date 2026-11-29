# 04: New Owner sees a one-time claim notice after signup

**What to build:** After signing up, a new **Owner** lands on the home page and sees one short notice confirming that their **Anonymous Link** is now theirs. The notice appears once, never for a returning user signing in, and never takes the place of real API data.

**Blocked by:** 01 — Visitor can create a Link from the home page

**Status:** resolved

- [x] The sign-up page sets a browser-session marker before the existing claim redirect runs.
- [x] The home page reads the marker once, shows the one-time notice, and clears it.
- [x] Signing in does not set the marker, so a returning **Owner** is not shown the notice.
- [x] The notice is only a hint: ownership and **Link** data still come from the API.
- [x] No backend redirect or endpoint is changed.
- [x] Pure helpers for reading and clearing the marker are covered by the existing Bun test runner.
- [x] Typechecking, linting, tests and a production build pass.
