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

/** The four fields the API returns for a Link, shared with the frontend. */
export type LinkJson = ReturnType<typeof toLinkJson>;
