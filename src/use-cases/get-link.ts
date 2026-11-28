import type { LinkStore, LinkWithShortUrl } from "../domain/link";
import { withShortUrl } from "../domain/short-url";

export interface GetLinkInput {
  shortCode: string;
  shortUrlBase: string;
}

export interface GetLinkDeps {
  store: LinkStore;
}

/** Read a link and its current click count without changing it. */
export async function getLink(
  input: GetLinkInput,
  deps: GetLinkDeps,
): Promise<LinkWithShortUrl | null> {
  const link = await deps.store.findByShortCode(input.shortCode);
  return link ? withShortUrl(link, input.shortUrlBase) : null;
}
