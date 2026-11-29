# 04: Operator can read the click count

**What to build:** An operator can read a link and its click count through the API, and can tell a missing short code apart from a real link.

**Blocked by:** 03.

**Status:** ready-for-agent

- [ ] `GET /api/v1/links/{shortCode}` returns 200 with the link and its current click count
- [ ] After redirects, the returned click count matches the number of clicks
- [ ] An unknown short code returns a JSON 404
- [ ] Reading the count does not itself change the count
