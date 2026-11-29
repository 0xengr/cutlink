# 09: Frontend is accessible and responsive end to end

**What to build:** Every frontend journey is comfortable to use with a keyboard, a screen reader, a phone or a large monitor. This final integration ticket verifies the whole product against the agreed accessibility and responsive baseline, after all feature slices have landed.

**Blocked by:** 03 — Visitor gets clear feedback for create errors; 04 — New Owner sees a one-time claim notice after signup; 05 — Owner can browse their Links on a dashboard; 06 — Owner can open a Link detail and edit its Long URL; 07 — Owner can delete a Link safely; 08 — Owner can read an Analytics View

**Status:** resolved

- [x] Text contrast meets WCAG AA at 4.5:1 and focus rings are visible on every interactive element.
- [x] Every task, including create, edit, delete, tabs and dialogs, can be completed with a keyboard only.
- [x] Loading, success and error changes are announced via live regions, and a failed submit moves focus to the error summary.
- [x] Touch targets are at least 44px and `prefers-reduced-motion` is respected.
- [x] Layouts are verified at 375, 768, 1024 and 1440 px with no horizontal scroll.
- [x] Icons are SVG rather than emoji and the look stays light-only for the MVP, with dark tokens left in place for later.
- [x] Typechecking, linting, tests and a production build pass at the end of the integration.
