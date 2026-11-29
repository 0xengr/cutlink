# Use 302 redirects so clicks can be counted

Browsers cache a 301 response and stop asking our service, so we could not count a **Click** on later visits. We use 302 (temporary) redirects because click counting is a v1 requirement. Consequence: every click reaches our servers; rate limiting and a real cache are planned for v2 to handle that load.
