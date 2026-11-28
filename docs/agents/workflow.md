# Workflow & skill ownership

Use the skills in order. Do not write another skill's output by hand:

1. `/grill-with-docs` — agree the design, then write only `GLOSSARY.md` and `docs/adr/`.
2. `/to-spec` — write `.scratch/<feature>/spec.md`.
3. `/to-tickets` — write `.scratch/<feature>/issues/NN-*.md`, only after the user approves the breakdown.
4. `/implement` — build the tickets: TDD, typecheck, tests, review, commit. The final commit step is pre-authorized by this workflow; see [Git rules](git.md).
5. `/code-review` — review the work at the end of implementation.

## Issue tracker

Issues and specs are local markdown files under `.scratch/<feature>/`. Conventions and wayfinding: [issue-tracker.md](issue-tracker.md).

## Domain docs

This repo is single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. How to read and use them — including the multi-context `GLOSSARY-MAP.md` case — is in [domain.md](domain.md).
