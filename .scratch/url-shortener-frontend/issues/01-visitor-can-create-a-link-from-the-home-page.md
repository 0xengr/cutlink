# 01: Visitor can create a Link from the home page

**What to build:** A visitor lands on a focused home page, enters a **Long URL**, creates a **Link**, and immediately sees the result with the **Short URL**, **Short code**, **Long URL** and **Click** count. A Copy control makes the **Short URL** easy to share. Signed-in visitors can use the same form. This ticket also establishes the shared API helper and the minimal Swiss-style design foundation that later tickets reuse.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The home page replaces the starter content and works for a visitor with no account.
- [x] A valid **Long URL** is sent to the existing create endpoint and the result card shows exactly the four returned fields.
- [x] A Copy control copies the **Short URL** and gives visible feedback.
- [x] During saving, the submit control is disabled and a loading state is shown.
- [x] One shared API helper handles same-origin calls, with absolute URLs built from the request origin for server reads and client mutations for changes, as recorded in ADR 0009.
- [x] Pure helpers for **Long URL** validation are covered by the existing Bun test runner.
- [x] The design foundation uses Minimalism & Swiss Style, the Geist font pair, monospace for **Short codes** and numbers, and a single green accent for the main action.
- [x] Typechecking, linting, tests and a production build pass.
