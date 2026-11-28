# Cutlink

Cutlink turns long web addresses into short ones and sends visitors to the original address. It is a REST backend with a SQLite database in development and hosted libSQL in production. See [GLOSSARY.md](GLOSSARY.md) for the domain language and [docs/adr/](docs/adr/) for the decisions behind the design.

## Requirements

- **bun@1.4.5** — pinned in `package.json` and `bun.lock`. Use `bun run <script>`; do not mix in npm, yarn or pnpm.
- Node.js for the Next.js 16 server (Bun runs the scripts and tests).

## Setup

```bash
bun install
bun run db:migrate     # applies the checked-in migrations
bun run dev            # http://localhost:3000
```

Development uses a local `file:cutlink.db`, which is ignored by version control. You do not need any environment variables to run locally. For a hosted database, copy `.env.example` to `.env.local` and fill in the values.

### Environment variables

| Variable | Development | Production |
| --- | --- | --- |
| `LIBSQL_URL` | Optional; defaults to `file:cutlink.db` | Required; must be a hosted `libsql:` or `https:` URL |
| `LIBSQL_AUTH_TOKEN` | Optional | Optional, for authenticated hosted libSQL |

Never commit `.env.local` or tokens. The database URL and driver are the same in both environments, so migrations and queries behave identically.

### Database and migrations

The schema lives in `db/schema.ts`; checked-in migrations live in `drizzle/`. After changing the schema, run `bun run db:generate` to create a migration, then `bun run db:migrate` to apply it. Apply migrations before starting the app against a new database.

## Everyday commands

| Command | What it does |
| --- | --- |
| `bun run dev` | development server |
| `bun run build` | production build |
| `bun run test` | test suite (`bun test`) |
| `bun run typecheck` | TypeScript without emitting files |
| `bun run lint` | Biome lint and format check |
| `bun run format` | rewrite files to Biome's format |
| `bun run db:generate` | generate a migration from the schema |
| `bun run db:migrate` | apply pending migrations |

Run all checks before shipping:

```bash
bun run typecheck && bun run lint && bun run test && bun run build
```

## API

Create a **link** from a **long URL**:

```bash
curl -X POST http://localhost:3000/api/v1/links \
  -H 'content-type: application/json' \
  -d '{"longUrl":"https://example.com/some/page"}'
# 201 {"shortUrl":"http://localhost:3000/1","shortCode":"1",
#      "longUrl":"https://example.com/some/page","clickCount":0}
```

Sending the same **long URL** again returns 200 with the same **link**. Invalid addresses return 400.

Follow the **short URL** (a **Click**):

```bash
curl -i http://localhost:3000/1
# 302 with Location: https://example.com/some/page
```

An unknown **short code** returns a plain-text 404 here.

Read a **link** and its **click count**:

```bash
curl http://localhost:3000/api/v1/links/1
# 200 {"shortUrl":"http://localhost:3000/1","shortCode":"1",
#      "longUrl":"https://example.com/some/page","clickCount":1}
```

An unknown **short code** returns a JSON 404 from this endpoint. Redirects use 302 rather than 301 so every **click** reaches the service and can be counted (see ADR-0002).

## Tests

The agreed seams are base-62 conversion, URL validation, and the create-link, redirect and read flows. Flow tests observe the public use cases with in-memory adapters at the `LinkStore`, `IdMaker` and `Cache` ports; they never mock our own modules.

## Logs

Every route emits one JSON request line (`event`, `method`, `path`) and, on a failure (unexpected error or validation error), one JSON error line (`event`, `method`, `path`, `error` as an error class name). Logs contain only route metadata: no query strings, headers, request bodies, error messages, long URLs or credentials. The path may contain a public **short code**. Next's own development-only request log is disabled because it includes full URLs.

## Deployment

Vercel's file system is temporary, so production requires `LIBSQL_URL` pointing at a hosted libSQL database. Apply migrations to that database as a deploy step, then run `bun run build`.
