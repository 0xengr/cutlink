# URL shortener frontend

Status: ready-for-agent

## Problem Statement

The backend can create **Links**, claim an **Anonymous Link** at signup, list, edit and delete owned **Links**, and report **Analytics Views** from **Click Events**. The browser side is still the create-next-app starter page plus a Clerk header. A visitor cannot create a **Link**, an **Owner** cannot manage or measure their **Links**, and the product looks like a template instead of a small, focused tool.

## Solution

Build a minimal, fast frontend that consumes the existing same-origin API unchanged. A visitor creates a **Link** on the home page and gets the result inline; after signup they see a one-time claim notice; an **Owner** gets a dashboard of their **Links** and a detail page with edit, delete and 1d/7d/30d analytics. Use Swiss/minimal visual design, Geist type, a single green accent, WCAG AA accessibility, and shadcn chart for daily **Click Event** counts. Make one small backend change so deleted and expired **Links** do not appear in list or detail responses.

## User Stories

1. As a visitor, I want to see a focused page for shortening addresses instead of starter boilerplate, so that I understand the product immediately.
2. As a visitor, I want to enter a **Long URL** and create a **Link** without an account, so that I can try the product first.
3. As a visitor, I want the result shown under the form with the **Short URL**, **Short code**, **Long URL** and **Click** count, so that I can use it without waiting for another page.
4. As a visitor, I want a Copy button for the **Short URL**, so that I can share it quickly.
5. As a visitor, I want clear feedback after copying, so that I know the action worked.
6. As a visitor, I want a loading state and a disabled submit button while saving, so that I do not submit twice.
7. As a visitor, I want validation errors next to the field and in a summary that takes focus, so that I know what to fix.
8. As a visitor, I want my entered text kept after a failed submit, so that I do not have to type it again.
9. As a visitor, I want errors to stay visible until I fix them, so that they do not disappear before I read them.
10. As a visitor, I want validation to happen after I leave a field or submit, so that I am not corrected while I am still typing.
11. As a visitor, I want a sign-up prompt when I have used my one free **Link**, so that I know the next step instead of seeing a red error.
12. As a visitor, I want a retry time when I send too many creates, so that I know when to try again.
13. As a visitor, I want to be told when my **Long URL** already has a **Link**, so that I can reuse the existing **Short URL**.
14. As a visitor, I want to follow a **Short URL** to its **Long URL**, so that the core product keeps working exactly as before.
15. As a visitor, I want a clear not-found page for an unknown **Short URL**, so that I am not left on a blank screen.
16. As a new user, I want to sign up with Google or GitHub through the existing Clerk pages, so that I can own more than one **Link**.
17. As a new user, I want a one-time notice after signup telling me my **Anonymous Link** is now mine, so that I know the claim worked.
18. As a returning user, I want signing in to leave the claim flow alone, so that I am not shown a signup-only notice.
19. As an **Owner**, I want a signed-in dashboard listing my **Links**, so that I can find and manage them.
20. As an **Owner**, I want an empty dashboard with a create action when I have no **Links**, so that I know what to do next.
21. As an **Owner**, I want each row to show the **Short URL**, **Short code**, **Long URL** and **Click** count, so that I can scan my **Links** quickly.
22. As an **Owner**, I want to open a detail page for one **Link**, so that I can work on it without clutter.
23. As an **Owner**, I want to change the **Long URL** in an inline form with the current value prefilled, so that I can fix a destination without changing the **Short code**.
24. As an **Owner**, I want Save and Cancel controls while editing, so that I can abandon a change safely.
25. As an **Owner**, I want the same **Long URL** rules on edit as on create, so that I cannot save an invalid address.
26. As an **Owner**, I want a clear error when the new **Long URL** already belongs to another **Link**, so that I can choose a different address.
27. As an **Owner**, I want to delete a **Link** through an in-app confirmation that explains the **Short URL** will stop working and **Clicks** are kept, so that I understand the consequence before acting.
28. As an **Owner**, I want to cancel a delete, so that an accidental click does not remove a **Link**.
29. As an **Owner**, I want to return to the dashboard after a successful delete and no longer see that **Link**, so that the list matches what actually works.
30. As an **Owner**, I want expired and deleted **Links** hidden from list and detail, so that I never manage a **Link** whose **Short URL** already returns 404.
31. As an **Owner**, I want a clear 403 message when I try to open someone else's **Link**, so that I understand it is not mine.
32. As an **Owner**, I want a clear 404 message when a **Link** does not exist, so that I can tell it apart from a permission error.
33. As a signed-out visitor, I want a sign-in prompt instead of a 404 when I open a protected page, so that I know how to continue.
34. As a signed-out visitor, I want an expired session to send me to sign-in, so that I do not get stuck on a broken page.
35. As an **Owner**, I want to choose a 1 day, 7 day or 30 day **Analytics View** with tabs, so that I can see short and long trends.
36. As an **Owner**, I want the chosen **Analytics View** in the page address, so that I can share or reload that exact view.
37. As an **Owner**, I want a sensible default view when the address has no valid value, so that the page always shows something useful.
38. As an **Owner**, I want the total **Click** count shown prominently, so that I can read it at a glance.
39. As an **Owner**, I want daily **Click Event** counts as a bar chart, so that I can see the shape of the traffic.
40. As an **Owner**, I want the chart readable by keyboard and screen reader, so that the information is not visual-only.
41. As an **Owner**, I want a text table alongside the chart, so that I can read exact daily numbers.
42. As an **Owner**, I want UTC days with zero-filled empty days including today, so that the chart has no misleading gaps.
43. As an **Owner**, I want referrer hosts listed with their counts, so that I know where **Clicks** came from.
44. As an **Owner**, I want missing or own referrer hosts labelled clearly, so that I do not see a blank value.
45. As an **Owner**, I want a "no **Clicks** in this view yet" message when there are none, so that an empty chart is explained.
46. As an **Owner**, I want consistent number formatting, so that counts are easy to compare.
47. As an **Owner**, I want analytics only for my own **Links**, so that other people's data stays private.
48. As a visitor using a keyboard, I want a visible focus ring and full keyboard access, so that I can complete every task without a mouse.
49. As a visitor using a screen reader, I want loading, success and error changes announced, so that I get the same feedback as other users.
50. As a visitor on a phone, I want touch targets at least 44px and no horizontal scroll, so that the tool works one-handed.
51. As a visitor who prefers reduced motion, I want animations reduced, so that the interface stays comfortable.
52. As a visitor on a small or large screen, I want the layout to adapt at 375, 768, 1024 and 1440 px, so that the tool is usable everywhere.
53. As a visitor, I want SVG icons rather than emoji, so that the interface looks consistent.
54. As a visitor, I want sharp grid-based layout, generous white space and one accent colour, so that the product does not look like a generic SaaS template.
55. As a maintainer, I want the frontend to call the existing endpoints, so that no new API surface is created except the agreed deletion filter.
56. As a maintainer, I want error status codes mapped in one shared place, so that messages stay consistent across pages.
57. As a maintainer, I want pure helpers tested with the existing Bun test runner, so that regressions are caught without a new test dependency.
58. As a maintainer, I want typechecking, linting, tests and a production build to pass, so that the app deploys cleanly.
59. As a maintainer, I want to read the version-matched Next.js guides before writing code, so that I follow this non-standard Next.js version.
60. As a maintainer, I want no secrets or private data in the browser code, so that credentials stay on the server.

## Implementation Decisions

- **Domain language**: use **Long URL**, **Short URL**, **Short code**, **Link**, **Click**, **Click Event**, **Analytics View**, **Owner** and **Anonymous Link** exactly as defined in the glossary. **Click** (the redirect request) and **Click Event** (the stored record) remain distinct in copy and code.
- **Design system**: Minimalism & Swiss Style from UI UX Pro Max — grid-based, sharp edges, high contrast, generous white space, no gradients or heavy shadows. Keep the Geist Sans and Geist Mono pair already loaded. The palette is off-white page, near-black ink and one deep green accent (`#15803D`) used only for the main action and positive states. **Short codes** and numbers use monospace; icons come from Lucide. Light mode only for the MVP, with existing dark tokens left in place. Accepted ADR 0008 covers the chart choice.
- **Pages**: a public home page with the create form and inline result card; a signed-in dashboard listing the **Owner**'s **Links**; a detail page for one **Link** with edit, delete and analytics; the existing Clerk sign-in and sign-up pages unchanged. No marketing landing page and no separate claim page.
- **Create interaction**: submit to the existing create endpoint. Show a result card with **Short URL**, **Short code**, **Long URL** and **Click** count, plus a Copy control with visible feedback. Treat 201 and 200 as success, with a distinct message for an existing **Long URL**. Map 409 to a sign-up prompt, 429 to a retry time read from `Retry-After`, and 400 to inline and summary errors. Keep all entered values after failure.
- **Claim notice**: the sign-up page sets a small browser-session marker; the home page reads it once, shows a one-time "your **Link** is now yours" notice, then clears it. The notice is a hint only — real data always comes from the API. Signing in does not set the marker. No backend redirect change.
- **Server reads and client mutations**: Server Components fetch the GET endpoints for the **Link** list, detail and **Analytics View**; client components send create, edit and delete through one small shared API helper. This follows accepted ADR 0009. Server reads build absolute URLs from the request origin; all calls are same-origin with no CORS assumptions. Map 401 to sign-in and show plain-language messages for 403 and 404.
- **Edit and delete**: edit is an inline form on the detail page with the **Long URL** prefilled and Save/Cancel controls; the **Short code** never changes. Delete uses an in-app confirmation dialog that states the **Short URL** stops redirecting while **Clicks** are kept; no native browser confirm. Successful delete returns to the dashboard.
- **Analytics**: the detail page uses `?view=1d`, `?view=7d` or `?view=30d`. Missing or unknown values fall back to 7d in the UI, but the API always receives a valid view. Show the stored total **Click** count prominently; draw the API's zero-filled UTC daily counts with a shadcn bar chart using `accessibilityLayer`, a fixed minimum height and the `--chart-1` token; keep a text table of the same numbers for screen readers. Referrer hosts stay a simple labelled count list. Empty results show "no **Clicks** in this view yet".
- **Backend change (the only one)**: the owner list and single-**Link** read must exclude soft-deleted and expired **Links**, so a deleted **Link** disappears from the dashboard and detail after the delete flow. All endpoint paths, request shapes, response fields and status codes otherwise stay the same; the **Link** response still has only **Short URL**, **Short code**, **Long URL** and **Click** count. Expiry display and editing remain out of scope.
- **Component boundaries**: shadcn primitives stay in the UI primitives folder; feature components are grouped by concern — create/result/list/actions for **Links**, panel/view tabs for analytics. Shared helpers cover API calls, formatting, validation and the claim marker. No new data-fetching or form library.
- **Accessibility**: WCAG AA with at least 4.5:1 text contrast, visible focus rings, full keyboard access, 44px touch targets, `aria-live` announcements for async state changes, a focusable error summary that links to invalid fields, persistent errors, validation on blur or submit, and `prefers-reduced-motion` support. Verify at 375, 768, 1024 and 1440 px with no horizontal scroll.
- **Tooling**: Bun only. Read the version-matched Next.js docs before coding because this Next.js version is non-standard and `cacheComponents` is enabled. Keep the managed block at the top of the repository guidance file intact. No mutating Git command or push without explicit approval.

## Testing Decisions

- A good test observes behavior through a public interface with an independent expected value. It does not assert on internal calls, private helpers or database rows, and it survives a refactor that leaves behavior unchanged.
- **Seam 1 (existing)**: the HTTP API seam. Extend the existing V2 route tests to prove that deleted and expired **Links** are absent from the list and single-**Link** responses, with Clerk and Memcached mocked at that boundary as today. No new low-level seam.
- **Seam 2 (new, one only)**: pure helpers in the shared library, tested with the existing Bun test runner — status-to-message mapping including `Retry-After`, **Long URL** validation, UTC date and count formatting, and claim-marker read/clear. No DOM or component test library is added.
- Prior art: V1 use-case tests use in-memory doubles for the store, ID maker and cache; V2 tests exercise the HTTP seam with Clerk and Memcached mocked. Both remain green.
- Pages, chart, dialogs, keyboard use and the four breakpoints are verified manually; there is no component-test seam.
- Quality gate: `bun run typecheck`, `bun run lint`, `bun run test` and `bun run build` all pass.

## Out of Scope

Team or organisation features, marketing landing pages, dark-mode toggle, expiry display or editing, custom **Short code** names, permanent erase of **Links**, new OAuth providers, admin roles, bulk actions, pagination, internationalisation and RTL, new endpoints beyond the deletion filter, charting alternatives to shadcn chart, DOM component tests, backend performance work, CORS handling, and any change to the stored **Click Event** shape.

## Further Notes

- Suggested ticket order: create tool and result card, signup claim notice, dashboard list and empty state, detail with edit and delete, analytics chart and referrers, then accessibility and responsive polish.
- ADR 0008 (shadcn chart with Recharts v3) and ADR 0009 (server reads, client mutations) were accepted during the grill. No glossary change was needed.
- The one backend filter change is deliberately included here so the frontend never shows a **Link** whose **Short URL** is already unavailable; it is not a general backend redesign.
- The design direction came from UI UX Pro Max: Minimalism & Swiss Style over Dark OLED and Soft UI Evolution, because the latter two are either dark-only or the generic SaaS look we want to avoid.
