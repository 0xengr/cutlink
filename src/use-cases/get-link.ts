import {
  isUnavailable,
  type LinkStore,
  type LinkWithShortUrl,
} from "../domain/link";
import { withShortUrl } from "../domain/short-url";

export interface GetLinkInput {
  shortCode: string;
  shortUrlBase: string;
}

export interface GetLinkDeps {
  store: LinkStore;
}

/** Read a working link and its current click count without changing it. */
export async function getLink(
  input: GetLinkInput,
  deps: GetLinkDeps,
): Promise<LinkWithShortUrl | null> {
  const link = await deps.store.findByShortCode(input.shortCode);
  if (!link || isUnavailable(link)) return null;
  return withShortUrl(link, input.shortUrlBase);
}
