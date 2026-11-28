import type { LinkStore } from "../domain/link";

export interface ClaimAnonymousLinkDeps {
  store: LinkStore;
}

/** Attach the browser's anonymous link to a new Owner, if it is still unclaimed. */
export async function claimAnonymousLink(
  shortCode: string | null,
  ownerId: string,
  deps: ClaimAnonymousLinkDeps,
) {
  if (!shortCode) return false;
  return (await deps.store.claim(shortCode, ownerId)) !== null;
}
