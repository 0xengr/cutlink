# URL shortener backend (v1)

Status: ready-for-agent

## Problem Statement

People need a short address they can type and share instead of a long web address. `cutlink` is a fresh starter template with no backend: there is nowhere to create a **short URL**, nowhere to follow it, and no record of a **click**. The backend must work cheaply at today's small traffic, yet be ready to grow to 10,000 reads per second by swapping components instead of rewriting the application.

## Solution

Build a REST backend that creates a **link** from a **long URL**, returns a **short URL**, redirects visitors to the **long URL** with a 302, and counts every **click**. Put the store, ID maker and cache behind small interfaces so each can be replaced later. Use a local SQLite file in development and hosted libSQL in production on Vercel, with the same SQL and driver on both sides.

## User Stories

1. As a visitor, I want to open a **short URL**, so that I reach the original page quickly.
2. As a visitor, I want a **short code** short enough to type and share, so that the address is easy to use.
3. As a visitor, I want an unknown **short code** to return a clear 404, so that I know the link does not exist.
4. As a link creator, I want to send a **long URL** and get a **short URL** back, so that I can share it.
5. As a link creator, I want the same **long URL** to always return the same **link**, so that I do not create duplicates.
6. As a link creator, I want different **long URLs** to get different **short codes**, so that no two links collide.
7. As a link creator, I want the address kept in a normalized form, so that redirection sends visitors to the right place.
8. As a link creator, I want invalid addresses rejected with a clear error, so that I do not create a broken **link**.
9. As a link creator, I want only `http` and `https` addresses accepted, so that unsafe schemes cannot be shortened.
10. As a link creator, I want very long addresses rejected, so that storage stays predictable.
11. As a link creator, I want to be stopped from shortening one of our own **short URLs**, so that no redirect loop is created.
12. As a link creator, I want a malformed request body to return a validation error, so that I can fix my request.
13. As a link creator, I want the response to include the **short URL**, **short code**, **long URL** and click count, so that I can display them.
14. As a link creator, I want an existing **long URL** to return status 200 with its **link**, so that I can treat the work as done.
15. As a link creator, I want a new **link** to return status 201, so that I know it was created.
16. As a link creator, I want two simultaneous requests for the same **long URL** to end with one **link**, so that no duplicate appears.
17. As an operator, I want every redirect to increase the click count, so that I can see how often a **link** is used.
18. As an operator, I want to read the click count for a **short code**, so that I can report it.
19. As an operator, I want a missing **short code** to give a JSON 404 from the API, so that I can tell it apart from a real **link**.
20. As an operator, I want redirects to use 302, so that every **click** reaches our service.
21. As an operator, I want one small server to handle today's traffic with room to spare, so that hosting stays cheap.
22. As an operator, I want a path to 10,000 reads per second by swapping components, so that I do not rewrite the app when it grows.
23. As an operator, I want a local database in development and a hosted database in production, so that deployment on Vercel is reliable.
24. As an operator, I want schema changes recorded as checked-in migrations, so that production changes are controlled.
25. As a maintainer, I want the store, ID maker and cache behind small interfaces, so that each can be replaced without touching the API.
26. As a maintainer, I want tests for base-62 encoding, URL validation and both flows, so that regressions are caught early.
27. As a maintainer, I want simple request and error logs that do not store private data, so that I can debug problems.
28. As a maintainer, I want typechecking, linting and a production build to pass, so that the app deploys cleanly.
29. As a future analytics user, I want a clear path from the click counter to click events, so that rich analytics can be added in v2.
30. As a future account owner, I want expiry, delete, edit and login planned for v2, so that the v1 schema does not block them.

## Implementation Decisions

- **Testing seams (from the grill-with-docs session)**: base-62 encoding, URL validation, and the two flows observed through their public interface. The flow seam is the highest and primary one; the two pure-function seams cover the trickiest logic.
- **Modules**: a pure base-62 encoder; a URL validator built on Zod and the native URL parser; three ports — `LinkStore`, `IdMaker`, `Cache`; Drizzle and libSQL adapters; two use cases (create link, resolve link); thin HTTP route handlers.
- **Ports**: `LinkStore` finds a **link** by **short code**, finds one by **long URL**, inserts one, and increments its click count. `IdMaker` reserves the next ID. `Cache` reads and stores a **long URL** for a **short code**, with a no-op implementation in v1.
- **ID and code**: the ID maker reserves a sequential ID; base-62 conversion turns it into a **short code** of 1 to 7 characters from `0-9a-zA-Z`. Seven is a maximum, not fixed padding.
- **API contract**: `POST /api/v1/links` takes `{ longUrl }` and returns 201 with `{ shortUrl, shortCode, longUrl, clickCount }`, or 200 with the existing **link**. `GET /api/v1/links/{shortCode}` returns the **link** and its click count, or 404. `GET /{shortCode}` returns a 302 redirect with a `Location` header, or a plain 404.
- **Schema**: a links table with a primary key, a unique **short code**, a unique **long URL**, a click counter with default zero, a creation timestamp, and nullable expiry and deletion timestamps for v2. A separate sequence table backs the ID maker. Unique indexes on the **short code** and **long URL**.
- **Idempotency and races**: look up by **long URL** first; rely on the unique **long URL** rule and catch a conflict to return the existing **link** when two requests race.
- **Validation**: Zod checks the request body; the native URL parser checks protocol (`http`/`https`), a 2,048 character maximum, and that the value is not one of our own **short URLs**.
- **Redirect**: 302 rather than 301 so that every **click** reaches the service and can be counted.
- **Configuration**: a local SQLite file in development (ignored by version control) and hosted libSQL through environment variables in production, using the same SQL and driver. A no-op cache in v1, with Redis or Next caching planned for v2.
- **Stack**: TypeScript, Bun for scripts, Next.js 16 App Router route handlers (Next itself runs on Node), REST and JSON, Drizzle ORM with `@libsql/client`, Drizzle Kit migrations, Zod, `bun test`, Biome.
- **Capacity**: v1 target is about 1.22 average and 3.65 peak requests per second, 5.5 million **links** and 54.8 GB over three years. The book's 100 million writes per day (~11 TB over three years) is a reference only, not the build target.
- **Domain language**: use **long URL**, **short URL**, **short code**, **link** and **click** exactly as defined in the glossary.

## Testing Decisions

- A good test observes behavior through a public interface and uses an independent expected value. It does not assert on internal calls, private helpers or database rows directly, and it survives a refactor that leaves behavior unchanged.
- Seams, agreed with the user: base-62 conversion, URL validation, and the create-link and redirect flows. The flow tests run through the public interface with in-memory adapters at the three ports; this mocks only system boundaries, never our own modules.
- Prior art: none — the repository is a fresh scaffold, so these are the first tests.

## Out of Scope

Custom short names, expiry, delete, edit, analytics dashboard, user login, rate limiting, real caching, frontend UI, database sharding, and load testing. These are planned for v2 or later.

## Further Notes

- The reference book's ten-year example says 365 TB, but 365 billion records times 100 bytes is 36.5 TB; the ten years appears to be counted twice. This spec uses the direct calculation.
- ADRs already accepted: base-62 from an auto-increment ID, 302 redirects for click counting, and Drizzle plus libSQL behind ports.
- Growth path: swap the store to libSQL or Postgres, the cache to Redis or Next caching, the ID maker to a distributed generator, and the click counter to batched click events. The web tier is stateless and scales by adding instances.
