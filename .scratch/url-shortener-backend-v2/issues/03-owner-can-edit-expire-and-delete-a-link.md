# 03: Owner can edit, expire and delete their link

**What to build:** An **Owner** can change the **long URL** of a **link**, set an expiry date when creating one, and soft-delete it. Expired and deleted **links** return 404; signed-out calls return 401 and wrong owners return 403.

**Blocked by:** 02.

**Status:** ready-for-agent

- [ ] The **Owner** can change the **long URL**; the **short code** never changes
- [ ] Expiry can be set at creation as an ISO date-time with timezone, and a past date returns 400
- [ ] A redirect to an expired **link** returns 404
- [ ] The **Owner** can soft-delete a **link**; its redirect returns 404 and its clicks are kept
- [ ] A signed-out owner action returns 401, a wrong owner returns 403, and a missing **link** returns 404
