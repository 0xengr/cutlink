import { getDatabase } from "../../db/client";
import { DrizzleLinkStore } from "./drizzle-link-store";
import { LibsqlIdMaker } from "./libsql-id-maker";

/** Build the real ports for a request, using the configured database. */
export function getCreateLinkDeps() {
  const db = getDatabase();
  return { store: new DrizzleLinkStore(db), idMaker: new LibsqlIdMaker(db) };
}
