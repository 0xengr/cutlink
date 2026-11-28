import { ForbiddenError, NotFoundError } from "../domain/errors";
import type { Link, LinkStore } from "../domain/link";

/** Load a link and check that this Owner may act on it. */
export async function requireOwnedLink(
  shortCode: string,
  ownerId: string,
  store: LinkStore,
): Promise<Link> {
  const link = await store.findByShortCode(shortCode);
  if (!link) throw new NotFoundError("Short code not found");
  if (link.ownerId !== ownerId) {
    throw new ForbiddenError("This link is not yours");
  }
  return link;
}
