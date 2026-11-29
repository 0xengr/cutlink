# 01: Developer can run the backend with a database and checks

**What to build:** A developer can start the backend locally with a real database, apply schema changes, and run the standard checks. This is the prefactor that makes the later slices easy to implement.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Dependencies for the agreed stack are installed
- [ ] A local SQLite database is created for development and ignored by version control
- [ ] The schema migration applies cleanly to an empty database
- [ ] Production database settings come from environment variables
- [ ] Dev, test, typecheck, lint and build scripts all run successfully
