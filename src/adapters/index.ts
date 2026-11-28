import { getDatabase } from "../../db/client";
import { DrizzleLinkStore } from "./drizzle-link-store";
import { LibsqlIdMaker } from "./libsql-id-maker";
import { NoOpCache } from "./no-op-cache";

/** Build the real ports for a request, using the configured database. */
export function getCreateLinkDeps() {
  const db = getDatabase();
  return { store: new DrizzleLinkStore(db), idMaker: new LibsqlIdMaker(db) };
}

/** Build the redirect flow's ports; the cache is swapped in a later version. */
export function getResolveLinkDeps() {
  return { store: new DrizzleLinkStore(getDatabase()), cache: new NoOpCache() };
}

/** Build the read flow's ports for a request. */
export function getReadLinkDeps() {
  return { store: new DrizzleLinkStore(getDatabase()) };
}
