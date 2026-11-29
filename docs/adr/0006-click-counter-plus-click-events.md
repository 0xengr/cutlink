# Keep a click counter and write Click Events too

A **Link** keeps a `click_count` for its total while every redirect also writes one **Click Event** with its time and referrer host. The API needs an instant total, and analytics needs history; recomputing the total from events on every read would be slower and more fragile. Consequence: a redirect performs two writes, events are kept for 90 days, and neither raw IP nor full user-agent is stored.
