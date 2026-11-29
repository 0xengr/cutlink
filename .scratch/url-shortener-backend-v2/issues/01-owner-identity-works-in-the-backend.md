# 01: Owner identity works in the backend

**What to build:** A signed-in person using Google or GitHub through Clerk is recognized inside protected backend calls, and a signed-out person gets a clear 401. The existing Clerk provider, proxy and sign-in/sign-up routes are reused.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] A protected endpoint returns 401 when the caller is signed out
- [ ] A protected endpoint can read the Clerk user id when the caller is signed in
- [ ] Google and GitHub sign-in options are available
- [ ] Existing V1 endpoints keep working for anonymous callers
