# 02: Link creator can create a link

**What to build:** A link creator sends a long URL and receives a short URL. The link is persisted with a base-62 short code, the same long URL always returns the same link, and invalid addresses are rejected. Two simultaneous requests for one long URL still produce a single link.

**Blocked by:** 01.

**Status:** ready-for-agent

- [ ] `POST /api/v1/links` with a valid long URL returns 201 with short URL, short code, long URL and click count of zero
- [ ] Sending the same long URL again returns 200 with the same link
- [ ] The short code is base-62 of a sequential ID, 1 to 7 characters from `0-9a-zA-Z`
- [ ] A malformed body, a non-http(s) address, an over-long address and one of our own short URLs are rejected with 400
- [ ] Two simultaneous creates of the same long URL end with one link
- [ ] The create flow is tested through its public interface at the agreed seam
