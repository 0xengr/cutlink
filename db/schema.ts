import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const links = sqliteTable(
  "links",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    shortCode: text("short_code").notNull().unique(),
    longUrl: text("long_url").notNull().unique(),
    clickCount: integer("click_count").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    expiresAt: integer("expires_at", { mode: "timestamp" }),
    deletedAt: integer("deleted_at", { mode: "timestamp" }),
    ownerId: text("owner_id"),
  },
  (table) => [index("links_owner_id_idx").on(table.ownerId)],
);

export const clickEvents = sqliteTable(
  "click_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    linkId: integer("link_id")
      .notNull()
      .references(() => links.id),
    occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
    referrerHost: text("referrer_host"),
  },
  (table) => [
    index("click_events_link_time_idx").on(table.linkId, table.occurredAt),
  ],
);

export const idSequence = sqliteTable("id_sequence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
});
