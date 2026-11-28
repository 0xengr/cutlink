import type { Cache, LinkStore } from "../domain/link";
import { requireOwnedLink } from "./owned-link";

export interface DeleteLinkInput {
  shortCode: string;
  ownerId: string;
}

export interface DeleteLinkDeps {
  store: LinkStore;
  cache: Cache;
}

/** Soft delete a link this Owner owns, keeping its record and clicks. */
export async function deleteLink(
  input: DeleteLinkInput,
  deps: DeleteLinkDeps,
): Promise<void> {
  await requireOwnedLink(input.shortCode, input.ownerId, deps.store);
  await deps.store.softDelete(input.shortCode);
  await deps.cache.remove(input.shortCode);
}
