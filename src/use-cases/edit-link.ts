import { NotFoundError, ValidationError } from "../domain/errors";
import type { Cache, LinkStore, LinkWithShortUrl } from "../domain/link";
import { withShortUrl } from "../domain/short-url";
import { ownOrigin, validateLongUrl } from "../domain/validate-long-url";
import { requireOwnedLink } from "./owned-link";

export interface EditLinkInput {
  shortCode: string;
  ownerId: string;
  body: unknown;
  shortUrlBase: string;
}

export interface EditLinkDeps {
  store: LinkStore;
  cache: Cache;
}

/** Change only the long URL of a link this Owner owns. */
export async function editLink(
  input: EditLinkInput,
  deps: EditLinkDeps,
): Promise<LinkWithShortUrl> {
  await requireOwnedLink(input.shortCode, input.ownerId, deps.store);

  const validation = validateLongUrl(input.body, ownOrigin(input.shortUrlBase));
  if (!validation.ok) throw new ValidationError(validation.error);

  const existing = await deps.store.findByLongUrl(validation.longUrl);
  if (existing && existing.shortCode !== input.shortCode) {
    throw new ValidationError("Long URL already has a link");
  }

  const updated = await deps.store.updateLongUrl(
    input.shortCode,
    validation.longUrl,
  );
  if (!updated) throw new NotFoundError("Short code not found");
  await deps.cache.remove(input.shortCode);
  return withShortUrl(updated, input.shortUrlBase);
}
