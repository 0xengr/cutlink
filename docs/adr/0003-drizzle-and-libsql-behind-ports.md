# Drizzle + libSQL behind small ports

Vercel has a temporary file system, so a local SQLite file cannot be the production store, and a future move to Postgres must not rewrite the handlers. We use Drizzle with `@libsql/client` behind the `LinkStore`, `IdMaker` and `Cache` ports: a local SQLite file in development and hosted libSQL in production use the same SQL and driver. Consequence: creating a **Link** costs an extra write to reserve an ID, and v1 ships a no-op `Cache`.
