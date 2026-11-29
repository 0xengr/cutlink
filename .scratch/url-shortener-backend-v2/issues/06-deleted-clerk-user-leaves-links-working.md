# 06: Deleted Clerk user leaves links working

**What to build:** A Clerk `user.deleted` event clears the **Owner** of that person's **links** through a public, signature-verified webhook. The **links** keep redirecting and keep their clicks.

**Blocked by:** 02.

**Status:** ready-for-agent

- [ ] The `user.deleted` webhook endpoint is public and verifies Clerk's signature
- [ ] The **Owner** is cleared on the user's **links**
- [ ] Those **links** keep redirecting and their clicks are kept
- [ ] Repeated or out-of-order events do not restore ownership
