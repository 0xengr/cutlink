# Cutlink

Cutlink turns long web addresses into short ones and sends visitors to the original address. The glossary below names the concepts shared by the backend and the future frontend.

## Language

**Long URL**:
The original web address that a **Link** points to.
_Avoid_: Original URL, target URL, destination

**Short URL**:
The full short address of a **Link**, made of our host and a **Short code**.
_Avoid_: Alias, tiny URL, shortened link

**Short code**:
The 1-7 character part of a **Short URL** that identifies a **Link**.
_Avoid_: Hash, slug, ID

**Link**:
One stored record that joins a **Long URL** to its **Short code** and counts its **Clicks**.
_Avoid_: URL record, mapping, row

**Click**:
One request to a **Short URL** that our server redirects to a **Long URL**.
_Avoid_: Hit, visit, view

## Ownership and activity

**Owner**:
The signed-in person who created a **Link** through Clerk.
_Avoid_: User, account, author

**Anonymous Link**:
A **Link** created without an **Owner**.
_Avoid_: Guest link, unowned link

**Click Event**:
One stored record of a **Click**, kept with its time and referrer host.
_Avoid_: Click, hit, analytics record

**Analytics View**:
A time window — 1 day, 7 days or 30 days — over which **Click Events** are counted.
_Avoid_: Date range, period, report
