# 02: Visitor gets one anonymous link, owner sees it after signup

**What to build:** A visitor can create one **Anonymous Link** per browser. Signing up claims that link for the new **Owner**, who can then list their **links**. Only a successful new **link** consumes the free quota; validation failures and duplicate **long URLs** do not.

**Blocked by:** 01.

**Status:** ready-for-agent

- [ ] The first create without signup succeeds and returns a **short URL**
- [ ] A second anonymous create is rejected with a clear message
- [ ] A failed validation or a duplicate **long URL** does not consume the quota
- [ ] Signing up attaches the **anonymous link** to the new **Owner**
- [ ] The **Owner** can list their **links**, and nobody else's links appear
- [ ] An **anonymous link** created in another browser is never claimed
