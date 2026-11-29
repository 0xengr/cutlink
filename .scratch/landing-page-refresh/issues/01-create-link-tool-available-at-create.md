# 01: Create Link tool available at /create

**What to build:** A visitor can reach the create tool at a dedicated public address and use the same form and result card as before. The header "Create" link points there, and the create experience keeps all of its validation, feedback and Copy behaviour.

Blocked by: None (can start immediately)

Status: ready-for-agent

- [ ] A public create route renders the existing form and result card with a short heading and one help line.
- [ ] The header "Create" link reaches the create route; "Dashboard" is unchanged.
- [ ] Creating a **Link** still shows the **Short URL**, **Short code**, **Long URL** and **Click** count with a working Copy control.
- [ ] Validation, quota, rate-limit and duplicate **Long URL** feedback are unchanged.
- [ ] Typechecking, tests and a production build pass.
