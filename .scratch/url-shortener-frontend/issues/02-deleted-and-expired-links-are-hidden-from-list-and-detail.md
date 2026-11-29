# 02: Deleted and expired Links are hidden from list and detail

**What to build:** An **Owner** never sees a **Link** in a list or detail response when its **Short URL** already returns 404 because the **Link** was soft-deleted or expired. This is the only backend change in the frontend effort; it makes every later owner-facing screen trustworthy.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The owner list response excludes soft-deleted and expired **Links**.
- [x] The single-**Link** read returns not found for a soft-deleted or expired **Link**.
- [x] No endpoint path, request shape, response field or status code changes elsewhere; the **Link** response keeps only **Short URL**, **Short code**, **Long URL** and **Click** count.
- [x] The existing HTTP API seam tests are extended with Clerk and Memcached mocked at that boundary.
- [x] All existing V1 and V2 tests remain green.
- [x] Typechecking, linting, tests and a production build pass.
