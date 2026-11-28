import type { LinkWithShortUrl } from "./link";

/** The API representation of a link. */
export function toLinkJson(link: LinkWithShortUrl) {
  return {
    shortUrl: link.shortUrl,
    shortCode: link.shortCode,
    longUrl: link.longUrl,
    clickCount: link.clickCount,
  };
}
