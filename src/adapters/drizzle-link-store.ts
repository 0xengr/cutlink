import { LibsqlError } from "@libsql/client";
import { eq, sql } from "drizzle-orm";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "../../db/schema";
import { DuplicateError } from "../domain/errors";
import type { Link, LinkStore, NewLink } from "../domain/link";

type Database = LibSQLDatabase<typeof schema>;

function toLink(stored: typeof schema.links.$inferSelect): Link {
  return {
    id: stored.id,
    shortCode: stored.shortCode,
    longUrl: stored.longUrl,
    clickCount: stored.clickCount,
    createdAt: stored.createdAt,
    expiresAt: stored.expiresAt,
    deletedAt: stored.deletedAt,
  };
}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof LibsqlError &&
    (error.extendedCode === "SQLITE_CONSTRAINT_UNIQUE" ||
      error.code === "SQLITE_CONSTRAINT")
  );
}

export class DrizzleLinkStore implements LinkStore {
  constructor(private readonly db: Database) {}

  async findByShortCode(shortCode: string) {
    const [stored] = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.shortCode, shortCode))
      .limit(1);
    return stored ? toLink(stored) : null;
  }

  async findByLongUrl(longUrl: string) {
    const [stored] = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.longUrl, longUrl))
      .limit(1);
    return stored ? toLink(stored) : null;
  }

  async insert(input: NewLink) {
    try {
      const [stored] = await this.db
        .insert(schema.links)
        .values({
          id: input.id,
          shortCode: input.shortCode,
          longUrl: input.longUrl,
        })
        .returning();
      return toLink(stored);
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateError();
      throw error;
    }
  }

  async incrementClickCount(shortCode: string) {
    const rows = await this.db
      .update(schema.links)
      .set({ clickCount: sql`${schema.links.clickCount} + 1` })
      .where(eq(schema.links.shortCode, shortCode))
      .returning({ clickCount: schema.links.clickCount });
    return rows[0]?.clickCount ?? null;
  }
}
