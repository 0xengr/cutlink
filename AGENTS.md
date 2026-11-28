<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Cutlink

Cutlink turns long web addresses into short ones and redirects visitors to the original address.

## Setup

- Package manager: **bun@1.4.5** (`bun.lock`). Use `bun run <script>`; don't mix in npm/yarn/pnpm.
- Commands: `bun run dev`, `bun run build`, `bun run lint` (Biome), `bun run format`. There is no `typecheck` script — use `bunx tsc --noEmit`.

## Instructions by topic

- [Workflow & skill ownership](docs/agents/workflow.md)
- [Git rules](docs/agents/git.md)
- [Tooling details](docs/agents/tooling.md)
- [Domain docs](docs/agents/domain.md)
- [Issue tracker](docs/agents/issue-tracker.md)
