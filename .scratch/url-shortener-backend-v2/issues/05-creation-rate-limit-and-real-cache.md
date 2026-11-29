# 05: Creation is rate limited and redirects use a real cache

**What to build:** Link creation is limited to 10 per minute with a 429 and `Retry-After`, and redirects are served from a Memcached cache that holds the link state needed to reject expired or deleted **links**. Both sit behind replaceable ports.

**Blocked by:** 03.

**Status:** ready-for-agent

- [ ] An 11th create within a minute returns JSON 429 with `Retry-After`
- [ ] The limit applies per **Owner** when signed in and per IP when anonymous
- [ ] Redirects and analytics reads are not rate limited
- [ ] A redirect lookup is served from the cache when present
- [ ] A cached expired or deleted **link** still returns 404
- [ ] Editing or deleting a **link** removes its cache entry
- [ ] The cache and rate limiter are behind swappable ports
