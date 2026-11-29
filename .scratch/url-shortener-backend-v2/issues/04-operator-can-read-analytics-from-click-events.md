# 04: Operator can read analytics from click events

**What to build:** Every redirect stores one **Click Event** with its time and referrer host. The **Owner** can read total clicks and daily counts through one analytics endpoint with 1-day, 7-day and 30-day **Analytics Views**.

**Blocked by:** 02.

**Status:** ready-for-agent

- [ ] Each successful redirect stores one **Click Event** with time and referrer host
- [ ] The referrer is reduced to its host; a missing or own host is stored as null
- [ ] No raw IP address or full user-agent is stored in **Click Events**
- [ ] The **Owner** can read total clicks and UTC daily counts for 1d, 7d and 30d views
- [ ] Days with no clicks appear as zero
- [ ] A signed-out call returns 401 and a non-owner returns 403
- [ ] **Click Events** are kept for 90 days
