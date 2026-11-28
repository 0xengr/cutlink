import type { LinkStore, LinkWithShortUrl } from "../domain/link";
import { withShortUrl } from "../domain/short-url";

export interface ListOwnerLinksInput {
  ownerId: string;
  shortUrlBase: string;
}

export interface ListOwnerLinksDeps {
  store: LinkStore;
}

/** Return only this Owner's links. */
export async function listOwnerLinks(
  input: ListOwnerLinksInput,
  deps: ListOwnerLinksDeps,
): Promise<LinkWithShortUrl[]> {
  const links = await deps.store.findByOwnerId(input.ownerId);
  return links.map((link) => withShortUrl(link, input.shortUrlBase));
}
