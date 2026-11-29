# URL shortener backend V2

Status: ready-for-agent

## Problem Statement

V1 can create **links**, redirect **clicks** and show a click count, but it has no idea who created a **link**, cannot expire, edit or delete one, and keeps no click history. The product now needs accounts, owner-only actions, a one-link free tier, analytics, abuse protection and a real cache. All of this must be added without changing any existing **short code** or breaking any existing **short URL**.

## Solution

Use Clerk (Google and GitHub) as the identity provider and store the Clerk user id directly on the **link** as an owner. Allow one **anonymous link** per browser, claimed at signup. Add owner-only edit, delete, listing and analytics with **click events**. Add a Memcached-backed cache and a creation rate limit, both behind replaceable ports. Keep every V1 endpoint and behavior intact.

## User Stories

1. As a visitor, I want to create one **link** without signing up, so that I can try the product first.
2. As a visitor, I want the one-link limit to follow my browser, so that I am not blocked by other people on my connection.
3. As a visitor, I want a clear error when I have used my one free link, so that I know signing up is the next step.
4. As a visitor, I want a rate-limit error with a retry time when I send too many creates, so that I know when to try again.
5. As a visitor, I want my **anonymous link** to keep redirecting, so that sharing it is safe.
6. As a visitor, I want an expired **link** to return 404, so that I am not sent to a stale page.
7. As a visitor, I want a deleted **link** to return 404, so that I am not sent to a removed page.
8. As a visitor, I want redirects to stay fast even with analytics writing, so that the short URL feels instant.
9. As a new user, I want to sign in with Google, so that I can get more links and analytics.
10. As a new user, I want to sign in with GitHub, so that I have a second familiar option.
11. As a new user, I want my one **anonymous link** attached to my account at signup, so that I do not lose my first link.
12. As an owner, I want to create more than one **link**, so that the product is useful after signup.
13. As an owner, I want to list the **links** I created, so that I can find and manage them.
14. As an owner, I want to change the **long URL** of my **link**, so that I can fix a destination without changing the **short code**.
15. As an owner, I want to set an expiry date when I create a **link**, so that it stops working automatically.
16. As an owner, I want a past expiry date rejected, so that I cannot create a broken **link**.
17. As an owner, I want to delete a **link**, so that it stops redirecting while its history is kept.
18. As an owner, I want to see total clicks for a **link**, so that I know how often it is used.
19. As an owner, I want analytics **views** of 1 day, 7 days and 30 days, so that I can see recent and longer trends.
20. As an owner, I want daily counts in UTC with empty days shown as zero, so that the chart is easy to read.
21. As an owner, I want analytics only for my own **links**, so that other people's data stays private.
22. As an owner, I want a clear 401 when I am signed out and try an owner action, so that I know to sign in.
23. As an owner, I want a clear 403 when I try to change someone else's **link**, so that I know it is not mine.
24. As an owner, I want a clear 404 when a **link** does not exist, so that I can tell it apart from a permission error.
25. As an owner, I want my **links** to keep working if I delete my account, so that people who received them are not stranded.
26. As an operator, I want every redirect counted once in the click total, so that the number stays trustworthy.
27. As an operator, I want every click stored as a **click event** with its time, so that analytics can draw history.
28. As an operator, I want only the referrer host stored, so that no personal address is kept.
29. As an operator, I want no raw IP address or full user-agent stored in analytics, so that data stays private.
30. As an operator, I want an IP used only for the rate-limit counter and never written to the database, so that limiting does not become tracking.
31. As an operator, I want **click events** kept for 90 days, so that storage stays bounded.
32. As an operator, I want an expired or deleted **link** rejected even when it is in the cache, so that caching cannot bypass the rules.
33. As an operator, I want the cache key removed when a **link** is edited or deleted, so that stale values do not survive.
34. As an operator, I want only link creation limited, so that visitors can still follow and read links.
35. As a maintainer, I want V1 endpoints and status codes unchanged, so that existing callers keep working.
36. As a maintainer, I want one migration that adds owner and click-event storage, so that deployment is controlled.
37. As a maintainer, I want no local user table, so that Clerk stays the only source of user identity.
38. As a maintainer, I want the Clerk deletion webhook verified and safe with repeated or out-of-order events, so that ownership cannot be resurrected by accident.
39. As a maintainer, I want Memcached behind the cache and rate-limit ports, so that it can be swapped for another provider.
40. As a maintainer, I want the cache treated as disposable, so that losing it never loses data.
41. As a maintainer, I want new behavior tested through the HTTP interface, so that tests describe what callers see.
42. As a maintainer, I want typechecking, linting and a production build to pass, so that the app deploys cleanly.

## Implementation Decisions

- **Identity**: reuse the existing Clerk provider, proxy middleware and sign-in/sign-up routes. Check `auth()` inside protected route handlers so a proxy matcher cannot silently drop the check. Clerk user id is stored as a nullable, indexed owner column on the **link**; no local user table.
- **Anonymous quota**: a signed, httpOnly cookie counts one **anonymous link** and stores its **short code**. Only a successful new **link** consumes the quota — validation failures and duplicate **long URLs** do not. Signup attaches the stored link to the new **Owner**; no other anonymous link is claimable.
- **Ports**: extend the link store with owner lookup, edit of the **long URL**, soft delete and click-event writes/reads. Change the cache port from a plain **long URL** string to the link state needed for a redirect decision (**long URL**, expiry, delete state) with a one-hour lifetime and explicit removal. Add a rate-limit port backed by Memcached counters. Keep the ID maker unchanged.
- **Modules**: use cases for create link, claim anonymous link, edit link, delete link, list owner links, resolve link, read analytics and handle user deletion; thin route handlers; Clerk auth helper; Memcached adapters for cache and rate limiting.
- **Schema**: add nullable `owner_id` to links with an index; add a click-events table with link id, time and referrer host, indexed by link and time; keep the existing nullable expiry and delete columns; one migration; existing rows get a null owner.
- **API contract**: keep all V1 endpoints unchanged. Add `PATCH` to change only the **long URL** (200), `DELETE` to soft-delete (204), `GET` to list the owner's **links**, `GET` analytics with a view parameter of 1d, 7d or 30d, and a public signature-verified Clerk webhook. Signed-out owner calls return 401, wrong owner 403, missing **link** 404.
- **Create input**: optional `expiresAt` as an ISO date-time with timezone; reject now or past dates with 400. All V1 URL validation rules stay the same.
- **Redirect**: still 302. On success, increase the click count and write one **click event** in the same request. An expired or deleted **link** returns 404 even on a cache hit. Cache entries are removed on edit and delete.
- **Analytics**: referrer is reduced to its host; missing or own host becomes null. Return total clicks plus UTC daily counts with zero-filled days. Events are kept 90 days.
- **Rate limiting**: at most 10 creates per minute per signed-in owner or per IP for anonymous callers, using Memcached counters with a 60-second window. Exceeding it returns 429 JSON with `Retry-After`. Checks live in the proxy and in the handler; redirects and analytics reads are not limited.
- **Cache**: MemCachier free tier through memjs, one-hour expiry, LRU eviction, no TLS accepted as recorded in the ADR. The cache holds no private data and is never a source of truth.
- **Capacity**: about 1.4 GB for 5.48 million **links** with owner id; about 1.35 GB for 100,000 **click events** per day over 90 days; MemCachier's 25 MB holds roughly 80,000–90,000 entries, about one day of new links, which is fine with a one-hour TTL.
- **Domain language**: use **long URL**, **short URL**, **short code**, **link**, **click**, **owner**, **anonymous link**, **click event** and **analytics view** exactly as defined in the glossary. **Click** (the request) and **click event** (the stored record) stay distinct.

## Testing Decisions

- A good test observes behavior through a public interface and uses an independent expected value. It does not assert on internal calls, private helpers or database rows directly, and it survives a refactor that leaves behavior unchanged.
- Seams, agreed in the grill session: the HTTP API seam for all new behavior, with Clerk auth and Memcached mocked at that boundary; the existing use-case tests are kept. No new low-level seams are added.
- Prior art: V1 has tests for base-62 conversion, URL validation and the create, read and redirect use cases, using in-memory doubles for the three ports. Those remain green.

## Out of Scope

Custom short names, changing or removing expiry after creation, permanent erase of links, admin roles, email/password login, OAuth providers other than Google and GitHub, frontend UI work beyond the existing Clerk routes, database sharding, load testing, TLS for Memcached, and moving the store to Postgres.

## Further Notes

- Phase order from the grill session: login first, then expiry, delete, edit, analytics, rate limiting and cache. The spec describes the end state; tickets can sequence it.
- ADRs already accepted: Clerk ownership on the link, one anonymous link claimed at signup, counter plus click events, Memcached without TLS.
- Growth path remains the V1 one: swap the store, cache, ID maker and event writes behind their ports; the web tier is stateless and scales by adding instances.
