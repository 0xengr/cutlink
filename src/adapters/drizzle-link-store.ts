import { LibsqlError } from "@libsql/client";
import { and, eq, isNull, sql } from "drizzle-orm";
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
    ownerId: stored.ownerId,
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

  async findByOwnerId(ownerId: string) {
    const stored = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.ownerId, ownerId))
      .orderBy(schema.links.id);
    return stored.map(toLink);
  }

  async insert(input: NewLink) {
    try {
      const [stored] = await this.db
        .insert(schema.links)
        .values({
          id: input.id,
          shortCode: input.shortCode,
          longUrl: input.longUrl,
          ownerId: input.ownerId,
          expiresAt: input.expiresAt,
        })
        .returning();
      return toLink(stored);
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateError();
      throw error;
    }
  }

  async claim(shortCode: string, ownerId: string) {
    const claimed = await this.db
      .update(schema.links)
      .set({ ownerId })
      .where(
        and(
          eq(schema.links.shortCode, shortCode),
          isNull(schema.links.ownerId),
        ),
      )
      .returning();
    return claimed[0] ? toLink(claimed[0]) : null;
  }

  async updateLongUrl(shortCode: string, longUrl: string) {
    const updated = await this.db
      .update(schema.links)
      .set({ longUrl })
      .where(eq(schema.links.shortCode, shortCode))
      .returning();
    return updated[0] ? toLink(updated[0]) : null;
  }

  async softDelete(shortCode: string) {
    const deleted = await this.db
      .update(schema.links)
      .set({ deletedAt: sql`(unixepoch())` })
      .where(eq(schema.links.shortCode, shortCode))
      .returning();
    return deleted[0] ? toLink(deleted[0]) : null;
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
