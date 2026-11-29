# 06: Owner can open a Link detail and edit its Long URL

**What to build:** An **Owner** can open one **Link** from the dashboard and change its **Long URL** in place. The current value is prefilled, the **Short code** never changes, and clear messages handle validation, a duplicate destination, someone else's **Link**, and a missing **Link**.

**Blocked by:** 05 — Owner can browse their Links on a dashboard

**Status:** resolved

- [x] A dashboard row opens a detail page showing the **Short URL**, **Short code**, **Long URL** and **Click** count.
- [x] The inline edit form is prefilled with the current **Long URL** and has Save and Cancel controls.
- [x] Editing uses the same **Long URL** validation as creation, and the **Short code** is unchanged after a successful save.
- [x] A destination that already belongs to another **Link** shows a plain-language error.
- [x] A 403 response says the **Link** is not the **Owner**'s; a 404 response says the **Link** was not found, so the two are distinguishable.
- [x] Validation errors stay inline and in a focusable summary, with input preserved and changes announced to screen readers.
- [x] Soft-deleted and expired **Links** cannot be opened as a detail page.
- [x] Typechecking, linting, tests and a production build pass.
