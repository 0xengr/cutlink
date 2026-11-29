# Base-62 short codes from an auto-increment ID

We need short codes that are unique and never need to be changed. We chose base-62 conversion of a sequential ID instead of hashing the long URL with collision resolution: there is no collision probing, the code stays short, and a different ID maker can be swapped in later without touching the API. Consequence: early codes are guessable in order, which we accept because a **short URL** is a public address, not a secret.
