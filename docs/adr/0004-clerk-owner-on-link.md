# Clerk owns identity; the Link carries the owner id

Clerk (Google and GitHub social connections) is the identity provider, and we store Clerk's user id directly as a nullable owner column on the **Link** instead of keeping our own user table. Clerk already owns sessions and user data, so a second user table would duplicate it and need syncing. On `user.deleted`, a verified webhook clears the owner so existing **Links** keep working. Consequence: ownership checks depend on Clerk at write time, and the webhook must verify its signature and tolerate repeated or unordered delivery.
