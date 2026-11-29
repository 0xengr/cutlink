# 07: Owner can delete a Link safely

**What to build:** An **Owner** can remove a **Link** after an in-app confirmation that explains the consequence. Cancelling changes nothing; confirming returns to the dashboard where the deleted **Link** no longer appears, while the stored **Clicks** are kept.

**Blocked by:** 06 — Owner can open a Link detail and edit its Long URL

**Status:** resolved

- [x] Delete starts with an in-app confirmation dialog stating that the **Short URL** will stop working but **Clicks** are kept.
- [x] Cancelling the dialog closes it and leaves the **Link** unchanged.
- [x] Confirming calls the existing delete endpoint and returns to the dashboard on success.
- [x] The deleted **Link** is absent from the dashboard after the delete, including on a fresh load.
- [x] A native browser confirm is not used.
- [x] The dialog is keyboard accessible, announces its purpose, and returns focus to a sensible place after closing.
- [x] 403 and 404 responses show plain-language messages.
- [x] Typechecking, linting, tests and a production build pass.
