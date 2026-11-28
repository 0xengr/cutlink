# Tooling details

## Package manager

bun@1.4.5, pinned in `package.json` and locked in `bun.lock`. Run scripts with `bun run <script>`; do not mix in npm/yarn/pnpm (the README's alternative commands are stale).

## Scripts

| Command               | What it runs                                  |
| --------------------- | --------------------------------------------- |
| `bun run dev`         | `next dev` — development server               |
| `bun run build`       | `next build` — production build               |
| `bun run lint`        | `biome check` — lint and format check         |
| `bun run format`      | `biome format --write` — rewrite formatting   |
| `bun run test`        | `bun test --pass-with-no-tests` — test runner |
| `bun run typecheck`   | `tsc --noEmit` — type checking                |
| `bun run db:generate` | `drizzle-kit generate` — create a migration   |
| `bun run db:migrate`  | apply migrations to the configured database   |

The test runner passes with no tests found; the agreed test seams belong to later tickets.

## TypeScript

`tsconfig.json`: strict mode, `noEmit`, bundler module resolution, and the `@/*` path alias to the repo root. `.next/types/**` is included, so a Next.js build may be needed before typechecking sees generated route types.

## Biome

`biome.json`: 2-space indent, recommended linter rules plus the Next.js and React domains, and organize-imports assist on. Biome ignores `node_modules`, `.next`, `dist`, and `build`.

## Next.js

The installed Next.js version is non-standard. The managed block at the top of the root `AGENTS.md` is rewritten by `next dev` — leave it intact. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices.
