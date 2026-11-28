import type { LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "../../db/schema";
import type { IdMaker } from "../domain/link";

export class LibsqlIdMaker implements IdMaker {
  constructor(private readonly db: LibSQLDatabase<typeof schema>) {}

  async nextId() {
    const [row] = await this.db
      .insert(schema.idSequence)
      .values({})
      .returning({ id: schema.idSequence.id });
    return row.id;
  }
}
