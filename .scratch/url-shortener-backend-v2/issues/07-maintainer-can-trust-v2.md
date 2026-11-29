# 07: Maintainer can trust V2

**What to build:** The new behavior is tested at the HTTP seam with Clerk and Memcached mocked at that boundary, the V1 tests stay green, the project builds cleanly, setup is documented, and the work is reviewed and committed.

**Blocked by:** 05, 06.

**Status:** ready-for-agent

- [ ] HTTP-seam tests cover the new endpoints with Clerk auth and Memcached mocked
- [ ] The V1 use-case tests still pass
- [ ] Typecheck, lint and production build pass
- [ ] Clerk and MemCachier setup and environment variables are documented
- [ ] The work is code-reviewed and committed to the current branch
