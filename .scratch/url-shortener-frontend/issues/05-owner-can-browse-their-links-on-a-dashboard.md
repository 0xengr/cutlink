# 05: Owner can browse their Links on a dashboard

**What to build:** A signed-in **Owner** can open a dashboard that lists only their **Links**, each showing the **Short URL**, **Short code**, **Long URL** and **Click** count. The list is fetched on the server, an empty account gets a clear next step, and a signed-out visitor gets a sign-in prompt rather than an error page.

**Blocked by:** 01 — Visitor can create a Link from the home page; 02 — Deleted and expired Links are hidden from list and detail

**Status:** resolved

- [x] The dashboard fetches the owner **Link** list on the server and shows only the current **Owner**'s **Links**.
- [x] Each row shows the four **Link** fields, with the **Short code** in monospace.
- [x] Soft-deleted and expired **Links** do not appear in the list.
- [x] An **Owner** with no **Links** sees an empty state with a create action.
- [x] A signed-out visitor sees a sign-in prompt instead of a 404, and an API 401 sends the user to sign-in.
- [x] The header offers navigation between the create tool and the dashboard.
- [x] Typechecking, linting, tests and a production build pass.
