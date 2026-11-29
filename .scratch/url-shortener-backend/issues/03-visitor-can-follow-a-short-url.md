# 03: Visitor can follow a short URL

**What to build:** A visitor opens a short URL and reaches the long URL. Every redirect is counted as a click, and an unknown short code gives a clear 404.

**Blocked by:** 02.

**Status:** ready-for-agent

- [ ] `GET /{shortCode}` returns 302 with a `Location` header set to the long URL
- [ ] An unknown short code returns a plain-text 404
- [ ] Each successful redirect increases the link's click count
- [ ] The cache port exists with a no-op implementation that can be swapped later
- [ ] The redirect flow is tested through its public interface at the agreed seam
