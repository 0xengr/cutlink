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

Development uses a local `file:cutlink.db`, which is ignored by version control. The database needs no environment variables locally, but the Clerk proxy runs on every matched route — including the V1 endpoints — so both Clerk keys are required to run the app. Sign-in, the deletion webhook and the cache need the additional settings below. Copy `.env.example` to `.env.local` and fill in the values you need. `.env.local` is ignored by version control — never commit it or any key.

### Environment variables

| Variable | Development | Production |
| --- | --- | --- |
| `LIBSQL_URL` | Optional; defaults to `file:cutlink.db` | Required; must be a hosted `libsql:` or `https:` URL |
| `LIBSQL_AUTH_TOKEN` | Optional | Optional, for authenticated hosted libSQL |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Required to run the app | Required; from the Clerk Dashboard |
| `CLERK_SECRET_KEY` | Required to run the app | Required; from the Clerk Dashboard, kept secret |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/` | `/` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/` | `/` |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Required to receive webhooks | Required; from the webhook endpoint |
| `ANONYMOUS_LINK_COOKIE_SECRET` | Optional; a development default is used | Required |
| `MEMCACHIER_SERVERS` (or `MEMCACHE_SERVERS`) | Optional; defaults to a local memcached | Required; the MemCachier server list |
| `MEMCACHIER_USERNAME` / `MEMCACHIER_PASSWORD` | Optional without SASL | MemCachier credentials when SASL is enabled |

The database URL and driver are the same in both environments, so migrations and queries behave identically.

### Clerk

1. Create an application in the [Clerk Dashboard](https://dashboard.clerk.com) and enable Google and GitHub as social connections. The existing `/sign-in` and `/sign-up` pages render the providers you enable.
2. Copy the publishable and secret keys from **API Keys** into the two Clerk key variables above. Keep the secret key out of version control.
3. Add a webhook endpoint pointing at `https://<your-host>/api/webhooks`, subscribed to `user.deleted`, and copy its signing secret into `CLERK_WEBHOOK_SIGNING_SECRET`. Every delivery is signature-verified; a deletion clears the **Owner** from that person's **links**, which keep redirecting and keep their clicks (see [ADR-0004](docs/adr/0004-clerk-owner-on-link.md)).

The endpoint is public and carries no user session. Repeated or out-of-order deliveries are harmless.

### MemCachier

The short-URL cache and the create rate limit use Memcached through `memjs`. For a hosted deployment, create a MemCachier cache and set `MEMCACHIER_SERVERS`, `MEMCACHIER_USERNAME` and `MEMCACHIER_PASSWORD`; `MEMCACHE_SERVERS` is accepted as a server-list fallback. For local work, a memcached on `localhost:11211` without SASL needs no credentials, and leaving the cache down is safe: redirects fall back to the store and creates are not blocked. TLS is deliberately not used ([ADR-0007](docs/adr/0007-memcached-without-tls.md)). The cache holds no private data and is never a source of truth.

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

### V2 endpoints

Owner actions use the signed-in **Owner** from Clerk. An optional `expiresAt` ISO date-time may be sent when creating a **link**; a date that is now or in the past is rejected with 400.

| Method and path | What it does | Success |
| --- | --- | --- |
| `PATCH /api/v2/links/<short-code>` | Change only the **long URL** | 200 |
| `DELETE /api/v2/links/<short-code>` | Soft-delete; the **link** and its clicks are kept | 204 |
| `GET /api/v2/links` | List the **Owner**'s **links** | 200 |
| `GET /api/v2/links/<short-code>/analytics?view=1d\|7d\|30d` | Total clicks and UTC daily counts | 200 |
| `GET /api/v2/owner` | Read the caller's Clerk id | 200 |
| `GET /api/v2/owner/claim` | Attach the browser's **anonymous link** at signup | 302 |
| `POST /api/webhooks` | Public, signature-verified Clerk `user.deleted` webhook | 200 |

Signed-out owner calls return 401, another Owner's **link** returns 403 and a missing **link** returns 404. An 11th create within a minute returns 429 JSON with `Retry-After`; redirects and analytics reads are not limited. A deleted **Owner**'s **links** keep redirecting and keep their clicks.

## Tests

The agreed seams are base-62 conversion, URL validation and the V1 use cases (in-memory adapters at the `LinkStore`, `IdMaker` and `Cache` ports), plus the HTTP API for all V2 behavior. HTTP-seam tests call the route handlers and mock Clerk auth and Memcached at that boundary; they cover create and rate limiting, redirect and cache, edit/delete/expiry, anonymous-link claims, analytics and the deletion webhook. They never mock our own modules.

## Logs

Every route emits one JSON request line (`event`, `method`, `path`) and, on a failure (unexpected error or validation error), one JSON error line (`event`, `method`, `path`, `error` as an error class name). Logs contain only route metadata: no query strings, headers, request bodies, error messages, long URLs or credentials. The path may contain a public **short code**. Next's own development-only request log is disabled because it includes full URLs.

## Deployment

Vercel's file system is temporary, so production requires `LIBSQL_URL` pointing at a hosted libSQL database. Apply migrations to that database as a deploy step, then run `bun run build`.
