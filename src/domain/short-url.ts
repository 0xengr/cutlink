import type { Link, LinkWithShortUrl } from "./link";

/** Build the short URL that points at a link on this host. */
export function withShortUrl(
  link: Link,
  shortUrlBase: string,
): LinkWithShortUrl {
  return {
    ...link,
    shortUrl: `${shortUrlBase.replace(/\/+$/, "")}/${link.shortCode}`,
  };
}
